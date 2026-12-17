import { logActivity } from './activity.js'
import { ApiError } from './errors.js'
import { msg } from './messages.js'
import { ownFile } from './files.js'
import { compare, normalNumber } from './registry.js'
import { inTransaction } from './transaction.js'
import { requireUser } from './users.js'

const GOVERNMENT = { roles: ['government'] }
const submitBody = {
  type: 'object',
  required: ['idNumber', 'fileId'],
  properties: { idNumber: { type: 'string', minLength: 3, maxLength: 60, pattern: '\\S' }, fileId: { type: 'string', maxLength: 22 } },
}
const decideBody = {
  type: 'object',
  required: ['approve'],
  properties: { approve: { type: 'boolean' }, reason: { type: 'string', maxLength: 500 } },
}

export async function latestVerification(pool, userId) {
  const [[row]] = await pool.execute('SELECT * FROM verifications WHERE user_id = ? ORDER BY id DESC LIMIT 1', [userId])
  return row ? { status: row.status, idNumber: row.id_number, fileId: row.file_id, reason: row.reason, submittedAt: row.submitted_at } : null
}

// Every request with its registry comparison, for the government desk only
export async function idRequests(pool) {
  const [rows] = await pool.query(
    `SELECT v.*, u.role, u.display_name, u.details, u.email, r.role AS r_role, r.name AS r_name, r.institution AS r_institution, reviewer.display_name AS reviewer,
            EXISTS (SELECT 1 FROM verifications o WHERE o.id_number = v.id_number AND o.status = 'approved' AND o.user_id <> v.user_id) AS used
     FROM verifications v
     JOIN users u ON u.id = v.user_id
     LEFT JOIN registry r ON r.id_number = v.id_number
     LEFT JOIN users reviewer ON reviewer.id = v.reviewer_id
     ORDER BY v.id DESC LIMIT 100`,
  )
  return rows.map((row) => {
    const entry = row.r_name ? { role: row.r_role, name: row.r_name, institution: row.r_institution } : null
    return {
      id: row.id,
      role: row.role,
      name: row.display_name,
      details: row.details,
      idNumber: row.id_number,
      fileId: row.file_id,
      status: row.status,
      reason: row.reason,
      reviewer: row.reviewer,
      submittedAt: row.submitted_at,
      decidedAt: row.decided_at,
      registry: entry,
      checks: compare(entry, { role: row.role, name: row.display_name, details: row.details }, Boolean(row.used)),
    }
  })
}

// `onApproved(db, user)` runs in the same transaction, for records that start with the approval
export async function verificationRoutes(app, { pool, changes, push = { later: () => {} }, onApproved = async () => {} }) {
  app.post('/verifications', { schema: { body: submitBody } }, async (request, reply) => {
    const user = await requireUser(pool, request, { pending: true })
    if (user.status === 'verified') throw new ApiError(409, 'already_decided', 'This account is already verified')
    await ownFile(pool, user.id, request.body.fileId, 'id')
    await inTransaction(pool, async (db) => {
      // Locks the account, so a double tap cannot create two requests
      await db.execute('SELECT id FROM users WHERE id = ? FOR UPDATE', [user.id])
      const [[open]] = await db.execute("SELECT id FROM verifications WHERE user_id = ? AND status = 'pending'", [user.id])
      if (open) throw new ApiError(409, 'already_pending', 'An ID is already waiting for review')
      await db.execute('INSERT INTO verifications (user_id, id_number, file_id) VALUES (?, ?, ?)', [user.id, normalNumber(request.body.idNumber), request.body.fileId])
      await db.execute("UPDATE users SET status = 'pending' WHERE id = ?", [user.id])
    })
    changes.bump()
    push.later({ role: 'government' }, { ...msg.idSent(user.display_name), url: '/government/ids', tag: `id-${user.id}` })
    return reply.code(201).send({ ok: true })
  })

  app.post('/verifications/:id/decide', { schema: { body: decideBody } }, async (request, reply) => {
    const reviewer = await requireUser(pool, request, GOVERNMENT)
    const { approve } = request.body
    const reason = request.body.reason?.trim() || null
    if (!approve && !reason) throw new ApiError(400, 'reason_needed', 'Say why the ID is rejected')
    const decided = await inTransaction(pool, async (db) => {
      const [[row]] = await db.execute('SELECT * FROM verifications WHERE id = ? FOR UPDATE', [request.params.id])
      if (!row) throw new ApiError(404, 'not_found', 'Not found')
      if (row.status !== 'pending') throw new ApiError(409, 'already_decided', 'Someone has already decided this')
      if (approve) {
        // Two people with one number: locking the registry entry makes the second approval wait and then fail
        await db.execute('SELECT id_number FROM registry WHERE id_number = ? FOR UPDATE', [row.id_number])
        const [[used]] = await db.execute("SELECT id FROM verifications WHERE id_number = ? AND status = 'approved' LIMIT 1", [row.id_number])
        if (used) throw new ApiError(409, 'id_in_use', 'Another account is already verified with this number')
      }
      await db.execute('UPDATE verifications SET status = ?, reason = ?, reviewer_id = ?, decided_at = UTC_TIMESTAMP() WHERE id = ?', [approve ? 'approved' : 'rejected', approve ? null : reason, reviewer.id, row.id])
      const [[user]] = await db.execute('SELECT * FROM users WHERE id = ?', [row.user_id])
      if (approve) {
        await db.execute("UPDATE users SET status = 'verified', verified_by = ?, verified_at = UTC_TIMESTAMP() WHERE id = ?", [reviewer.details.office, row.user_id])
        await onApproved(db, user)
      } else {
        await db.execute("UPDATE users SET status = 'rejected' WHERE id = ?", [row.user_id])
      }
      // The person's name only: the ID number and the reason stay out of the log
      await logActivity(db, reviewer, approve ? 'id.approve' : 'id.reject', { type: 'id', id: row.id, title: user.display_name })
      return row
    })
    changes.bump()
    push.later({ users: [decided.user_id] }, { ...(approve ? msg.idApproved() : msg.idRejected(reason)), url: '/verify', tag: 'verification' })
    return reply.code(204).send()
  })
}
