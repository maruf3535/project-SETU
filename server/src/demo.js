import { logActivity } from './activity.js'
import { FAKE_CARDS, REGISTRY } from './registry.js'
import { clearSample, seedSample } from './sample.js'
import { inTransaction } from './transaction.js'
import { requireUser } from './users.js'

export async function currentRun(pool) {
  const [[{ run }]] = await pool.query('SELECT COALESCE(MAX(id), 0) AS run FROM demo_runs')
  return run
}

// Tools for the people presenting: the project owners
const requirePresenter = (pool, request) => requireUser(pool, request, { roles: ['owner'] })

export async function demoRoutes(app, { pool, changes, storage }) {
  app.get('/demo/cards', async (request) => {
    await requirePresenter(pool, request)
    const [rows] = await pool.query("SELECT DISTINCT id_number FROM verifications WHERE status = 'approved'")
    const used = new Set(rows.map((r) => r.id_number))
    const cards = [...REGISTRY, ...FAKE_CARDS].map(({ id_number: number, ...card }) => ({ ...card, number, used: used.has(number) }))
    return { cards }
  })

  // Removes everything people did and brings the sample records back. Team accounts and sign-ins stay.
  const body = { type: 'object', required: ['confirm'], properties: { confirm: { const: 'RESET' } } }
  app.post('/demo/reset', { schema: { body } }, async (request, reply) => {
    const user = await requirePresenter(pool, request)
    const uploads = await inTransaction(pool, async (db) => {
      // Held until the end, so two resets cannot run into each other
      const [run] = await db.execute('INSERT INTO demo_runs (reset_by) VALUES (?)', [user.id])
      await db.query('SELECT id FROM users FOR UPDATE')
      await clearSample(db)
      await db.query('DELETE FROM verifications')
      const [files] = await db.query('SELECT id FROM files FOR UPDATE')
      await db.query('DELETE FROM files')
      await db.query("DELETE FROM users WHERE is_team = 0 AND role <> 'owner'")
      await db.query('UPDATE users SET profile = NULL')
      await seedSample(db)
      // The log starts again with the sample entries; this reset is its first real one
      await logActivity(db, user, 'demo.reset', { type: 'demo', id: run.insertId })
      return files.map((f) => f.id)
    })
    // Only after the reset is saved: a failed reset must not lose files
    await storage.remove(uploads)
    request.log.info({ by: user.id }, 'demo reset')
    changes.bump()
    return reply.code(204).send()
  })
}
