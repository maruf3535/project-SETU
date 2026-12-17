import { logActivity } from './activity.js'
import { newPassword } from './accounts.js'
import { ApiError } from './errors.js'
import { hashPassword } from './passwords.js'
import { openPassword, sealPassword } from './shownPasswords.js'
import { inTransaction } from './transaction.js'
import { requireUser } from './users.js'

const OWNER = { roles: ['owner'] }
export const requireOwner = (pool, request) => requireUser(pool, request, OWNER)

// Public switches every page needs, such as whether important actions ask for the demo passcode
export async function readSettings(pool) {
  const [rows] = await pool.query('SELECT name, value FROM settings')
  const values = Object.fromEntries(rows.map((r) => [r.name, r.value]))
  return { passcode: values.passcode === true }
}

// What the control page shows; only owners get it
export async function controlState(pool) {
  const one = async (sql) => (await pool.query(sql))[0][0].n
  const counts = {
    accounts: await one("SELECT COUNT(*) AS n FROM users WHERE role <> 'owner'"),
    visitors: await one("SELECT COUNT(*) AS n FROM users WHERE is_team = 0 AND role <> 'owner'"),
    idsWaiting: await one("SELECT COUNT(*) AS n FROM verifications WHERE status = 'pending'"),
    idsApproved: await one("SELECT COUNT(*) AS n FROM verifications WHERE status = 'approved'"),
    challenges: await one('SELECT COUNT(*) AS n FROM challenges'),
    challengesWaiting: await one("SELECT COUNT(*) AS n FROM challenges WHERE status = 'review'"),
    notes: await one('SELECT COUNT(*) AS n FROM notes'),
    notesWaiting: await one("SELECT COUNT(*) AS n FROM notes WHERE status = 'in_review'"),
  }
  const [users] = await pool.query('SELECT id, email, role, status, display_name, is_team, created_at FROM users ORDER BY id DESC LIMIT 500')
  return {
    counts,
    users: users.map((u) => ({ id: u.id, email: u.email, role: u.role, status: u.status, name: u.display_name, team: Boolean(u.is_team), createdAt: u.created_at })),
  }
}

const settingsBody = { type: 'object', required: ['passcode'], properties: { passcode: { type: 'boolean' } }, additionalProperties: false }
const suspendBody = { type: 'object', required: ['suspended'], properties: { suspended: { type: 'boolean' } } }

export async function ownerRoutes(app, { pool, changes }) {
  app.post('/owner/settings', { schema: { body: settingsBody } }, async (request, reply) => {
    const owner = await requireOwner(pool, request)
    const { passcode } = request.body
    await inTransaction(pool, async (db) => {
      const [[now]] = await db.query("SELECT value FROM settings WHERE name = 'passcode' FOR UPDATE")
      if (now?.value === passcode) return
      await db.execute("UPDATE settings SET value = ? WHERE name = 'passcode'", [JSON.stringify(passcode)])
      await logActivity(db, owner, passcode ? 'passcode.on' : 'passcode.off', { type: 'setting', id: 'passcode' })
    })
    request.log.info({ by: owner.id, passcode }, 'settings changed')
    changes.bump()
    return reply.code(204).send()
  })

  // Owners are managed on the server only, so one owner cannot lock out another from here
  async function target(id, db = pool, lock = '') {
    const [[user]] = await db.execute(`SELECT * FROM users WHERE id = ? ${lock}`, [id])
    if (!user) throw new ApiError(404, 'not_found', 'No such account')
    if (user.role === 'owner') throw new ApiError(403, 'owner_account', 'Owner accounts are changed on the server')
    return user
  }

  // Every browser of the account: no session and no notifications
  async function signOutEverywhere(userId, db = pool) {
    await db.execute('DELETE FROM sessions WHERE user_id = ?', [userId])
    await db.execute('DELETE FROM push_subscriptions WHERE user_id = ?', [userId])
  }

  // A suspended account is signed out everywhere and cannot sign in until it is let back
  app.post('/owner/users/:id/suspend', { schema: { body: suspendBody } }, async (request, reply) => {
    const owner = await requireOwner(pool, request)
    const { suspended } = request.body
    const user = await inTransaction(pool, async (db) => {
      const user = await target(request.params.id, db, 'FOR UPDATE')
      if (suspended === (user.status === 'suspended')) return null
      // Coming back, the account returns to where its ID review left it
      const [[last]] = await db.execute('SELECT status FROM verifications WHERE user_id = ? ORDER BY id DESC LIMIT 1', [user.id])
      const back = user.verified_at ? 'verified' : last?.status === 'rejected' ? 'rejected' : 'pending'
      await db.execute('UPDATE users SET status = ? WHERE id = ?', [suspended ? 'suspended' : back, user.id])
      if (suspended) await signOutEverywhere(user.id, db)
      await logActivity(db, owner, suspended ? 'account.suspend' : 'account.unsuspend', { type: 'account', id: user.id, title: user.display_name })
      return user
    })
    if (!user) return reply.code(204).send()
    request.log.info({ by: owner.id, user: user.id, suspended }, 'account suspension changed')
    changes.bump()
    return reply.code(204).send()
  })

  // Asked for only when an owner switches passwords on, so they are not part of the regular state
  app.get('/owner/passwords', async (request) => {
    const owner = await requireOwner(pool, request)
    const [rows] = await pool.query('SELECT id, shown_password FROM users WHERE shown_password IS NOT NULL')
    request.log.info({ by: owner.id }, 'passwords shown')
    return { passwords: Object.fromEntries(rows.map((r) => [r.id, openPassword(r.shown_password)]).filter(([, password]) => password)) }
  })

  // Old sessions end; the owners can read the new password later on the accounts page
  app.post('/owner/users/:id/password', async (request) => {
    const owner = await requireOwner(pool, request)
    const user = await target(request.params.id)
    const password = newPassword()
    await pool.execute('UPDATE users SET password_hash = ?, shown_password = ? WHERE id = ?', [await hashPassword(password), sealPassword(password), user.id])
    await signOutEverywhere(user.id)
    request.log.info({ by: owner.id, user: user.id }, 'password reset by owner')
    return { password }
  })
}
