import { ApiError } from './errors.js'
import { actorOf, requireUser } from './users.js'

const PAGE = 50

// What the government desk sees: work that came in for review, and what was decided
const REVIEW = [
  'id.approve', 'id.reject', 'challenge.post', 'challenge.approve', 'challenge.return', 'note.upload', 'note.approve', 'note.return',
  'comment.report', 'comment.keep', 'comment.remove',
]

// Adds one line to the log. `db` is the connection of the running transaction, so the change and its
// line are saved together or not at all. Give only a title: never a reason, a note, a number or a contact.
export async function logActivity(db, user, action, { type, id, title = '' }) {
  if (db.getConnection) throw new Error('The activity log needs the connection of the transaction')
  const two = typeof title === 'object' ? title : { en: title }
  const cut = (text) => (text ? [...text].slice(0, 200).join('') : null)
  await db.execute('INSERT INTO activity_log (actor_id, actor_name, actor_role, action, item_type, item_id, item_title, item_title_bn) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [
    actorOf(user), user.display_name, user.role, action, type, String(id), cut(two.en) ?? '', cut(two.bn),
  ])
}

const time = { type: 'string', format: 'date-time', maxLength: 40 }
const query = {
  type: 'object',
  required: ['scope'],
  properties: {
    scope: { type: 'string', enum: ['all', 'review', 'own'] },
    role: { type: 'string', maxLength: 20 },
    action: { type: 'string', maxLength: 40 },
    from: time,
    to: time,
    q: { type: 'string', maxLength: 100 },
    before: { type: 'string', pattern: '^\\d{1,15}_\\d{1,18}$' },
  },
}

const entry = (r) => ({
  id: r.id,
  at: r.at,
  actorId: r.actor_id,
  name: r.actor_name,
  role: r.actor_role,
  action: r.action,
  item: { type: r.item_type, id: r.item_id, title: r.item_title_bn ? { en: r.item_title, bn: r.item_title_bn } : r.item_title },
  sample: r.sample_id !== null,
})

export async function activityRoutes(app, { pool }) {
  // Pages of 50, newest first. `next` is where the following page starts. The first page also carries
  // the number of matches and the roles and actions that occur, so a page offers no empty filter.
  app.get('/activity', { schema: { querystring: query } }, async (request) => {
    const { scope, role, action, from, to, q = '', before } = request.query
    const user = await requireUser(pool, request, scope === 'own' ? {} : { roles: [scope === 'all' ? 'owner' : 'government'] })

    // Never relaxed: what this account may see, and the typed search
    const must = { sql: ['1 = 1'], values: [] }
    const need = (sql, ...values) => {
      must.sql.push(sql)
      must.values.push(...values)
    }
    if (scope === 'own') need('actor_id = ?', actorOf(user))
    if (scope === 'review') need('action IN (?)', REVIEW)
    const visible = { sql: must.sql.join(' AND '), values: [...must.values] }
    if (q.trim()) {
      const like = `%${q.trim().replace(/[\\%_]/g, '\\$&')}%`
      need('(actor_name LIKE ? OR item_title LIKE ? OR item_title_bn LIKE ?)', like, like, like)
    }
    const filters = [
      role && ['actor_role = ?', role],
      action && ['action = ?', action],
      from && ['at >= ?', new Date(from)],
      to && ['at < ?', new Date(to)],
    ].filter(Boolean)
    if (filters.some(([, value]) => value instanceof Date && Number.isNaN(value.getTime()))) throw new ApiError(400, 'bad_request', 'Not a date')

    const where = [...must.sql, ...filters.map(([sql]) => sql)].join(' AND ')
    const values = [...must.values, ...filters.map(([, value]) => value)]
    const [ms, id] = before?.split('_').map(Number) ?? []
    const after = before ? ' AND (at < ? OR (at = ? AND id < ?))' : ''
    const start = before ? [new Date(ms), new Date(ms), id] : []
    const [rows] = await pool.query(`SELECT * FROM activity_log WHERE ${where}${after} ORDER BY at DESC, id DESC LIMIT ?`, [...values, ...start, PAGE + 1])
    const page = rows.slice(0, PAGE)
    const last = page.at(-1)
    const answer = { entries: page.map(entry), next: rows.length > PAGE ? `${last.at.getTime()}_${last.id}` : null }
    if (before) return answer

    const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM activity_log WHERE ${where}`, values)
    const [kinds] = await pool.query(`SELECT DISTINCT actor_role, action FROM activity_log WHERE ${visible.sql}`, visible.values)
    Object.assign(answer, { total, roles: [...new Set(kinds.map((k) => k.actor_role))], actions: [...new Set(kinds.map((k) => k.action))] })
    // Nothing passed every filter: the entries that pass the most, for the page's "closest" list
    if (!total && filters.length > 1) {
      const score = filters.map(([sql]) => `(${sql})`).join(' + ')
      // Only those with the best score, as matchOrClosest in src/utils/closest.js does
      const [near] = await pool.query(`SELECT *, ${score} AS score FROM activity_log WHERE ${must.sql.join(' AND ')} ORDER BY score DESC, at DESC, id DESC LIMIT ?`, [
        ...filters.map(([, value]) => value), ...must.values, PAGE,
      ])
      answer.near = near.filter((r) => r.score > 0 && r.score === near[0].score).map(entry)
    }
    return answer
  })
}
