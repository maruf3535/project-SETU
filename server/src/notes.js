import { randomBytes } from 'node:crypto'
import { ApiError } from './errors.js'
import { ownFile } from './files.js'
import { msg } from './messages.js'
import { initialsOf } from './students.js'
import { inTransaction } from './transaction.js'
import { actorOf, requireUser } from './users.js'

const APPROVED_POINTS = 50
const RATED_POINTS = 5
// Which students a teacher's notes are for
const TEACHES = { primary: 'school', highSchool: 'school', collegeTeacher: 'college', universityTeacher: 'university' }

const line = (maxLength) => ({ type: 'string', minLength: 1, maxLength, pattern: '\\S' })
const noteBody = {
  type: 'object',
  required: ['title', 'subject', 'pages', 'fileId'],
  properties: { title: line(200), subject: line(200), pages: { type: 'integer', minimum: 1, maximum: 2000 }, fileId: { type: 'string', maxLength: 22 } },
}
const reviewBody = { type: 'object', required: ['approve'], properties: { approve: { type: 'boolean' }, note: { type: 'string', maxLength: 1000 } } }
const rateBody = { type: 'object', required: ['stars'], properties: { stars: { type: 'integer', minimum: 1, maximum: 5 } } }

// Reviewed notes are for everyone; the others only for their author and the review desk
export async function listNotes(pool, viewer) {
  const me = actorOf(viewer)
  const [rows] = await pool.query('SELECT n.*, f.name AS file_name, f.mime FROM notes n LEFT JOIN files f ON f.id = n.file_id ORDER BY n.seq DESC')
  const [rated] = await pool.execute('SELECT note_id FROM note_ratings WHERE student_id = ?', [me])
  const notes = rows
    .filter((r) => r.status === 'reviewed' || r.author_id === me || viewer.role === 'government')
    .map((r) => ({
      ...r.content,
      id: r.id,
      authorId: r.author_id,
      status: r.status,
      reviewNote: r.review_note,
      rating: r.ratings ? Math.round((Number(r.stars) / r.ratings) * 10) / 10 : 0,
      ratings: r.ratings,
      file: r.file_id && { id: r.file_id, name: r.file_name, mime: r.mime },
    }))
  return { notes, ratedNotes: rated.map((r) => `${me}:${r.note_id}`) }
}

export async function canReadNote(pool, file, user) {
  if (user.role === 'government') return true
  const [[note]] = await pool.execute("SELECT 1 FROM notes WHERE file_id = ? AND status = 'reviewed' LIMIT 1", [file.id])
  return Boolean(note)
}

export async function noteRoutes(app, { pool, changes, push = { later: () => {} } }) {
  async function locked(db, id) {
    const [[note]] = await db.execute('SELECT * FROM notes WHERE id = ? FOR UPDATE', [id])
    if (!note) throw new ApiError(404, 'not_found', 'Not found')
    return note
  }
  const addPoints = (db, studentId, amount) => db.execute('UPDATE students SET points = points + ? WHERE id = ?', [amount, studentId])

  app.post('/notes', { schema: { body: noteBody } }, async (request, reply) => {
    const user = await requireUser(pool, request, { roles: ['student', 'teacher'] })
    const { title, subject, pages, fileId } = request.body
    const file = await ownFile(pool, user.id, fileId, 'note')
    const now = new Date().toISOString()
    const content = {
      level: TEACHES[user.details.level] ?? user.details.level,
      author: user.display_name,
      authorRole: user.role,
      initials: initialsOf(user.display_name),
      title: title.trim(),
      subject: subject.trim(),
      pages,
      createdAt: now.slice(0, 10),
      sentAt: now,
    }
    const id = `nt-${randomBytes(8).toString('hex')}`
    await pool.execute('INSERT INTO notes (id, author_id, user_id, content, file_id) VALUES (?, ?, ?, ?, ?)', [id, actorOf(user), user.id, JSON.stringify(content), file.id])
    changes.bump()
    push.later({ role: 'government' }, { ...msg.noteSent(user.display_name, content.title), url: '/government', tag: id })
    return reply.code(201).send({ id })
  })

  app.post('/notes/:id/review', { schema: { body: reviewBody } }, async (request, reply) => {
    await requireUser(pool, request, { roles: ['government'] })
    const { approve, note: reason = '' } = request.body
    if (!approve && !reason.trim()) throw new ApiError(400, 'reason_needed', 'Write what to change')
    const note = await inTransaction(pool, async (db) => {
      const note = await locked(db, request.params.id)
      if (note.status !== 'in_review') throw new ApiError(409, 'already_decided', 'This note is already decided')
      await db.execute('UPDATE notes SET status = ?, review_note = ? WHERE id = ?', [approve ? 'reviewed' : 'rejected', approve ? null : reason.trim(), note.id])
      if (approve) await addPoints(db, note.author_id, APPROVED_POINTS)
      return note
    })
    changes.bump()
    const to = note.user_id ? { users: [note.user_id] } : { actors: [note.author_id] }
    push.later(to, { ...(approve ? msg.noteLive(note.content.title, APPROVED_POINTS) : msg.noteReturned(reason.trim())), url: `/${note.content.authorRole ?? 'student'}/notes`, tag: note.id })
    return reply.code(204).send()
  })

  app.post('/notes/:id/rate', { schema: { body: rateBody } }, async (request, reply) => {
    const user = await requireUser(pool, request, { roles: ['student'] })
    const me = actorOf(user)
    await inTransaction(pool, async (db) => {
      const note = await locked(db, request.params.id)
      if (note.status !== 'reviewed') throw new ApiError(409, 'wrong_status', 'This note is not public')
      if (note.author_id === me) throw new ApiError(403, 'own_note', 'You cannot rate your own note')
      const [added] = await db.execute('INSERT IGNORE INTO note_ratings (note_id, student_id, stars) VALUES (?, ?, ?)', [note.id, me, request.body.stars])
      if (!added.affectedRows) throw new ApiError(409, 'already_rated', 'You already rated this note')
      await db.execute('UPDATE notes SET stars = stars + ?, ratings = ratings + 1 WHERE id = ?', [request.body.stars, note.id])
      await addPoints(db, me, RATED_POINTS)
    })
    changes.bump()
    return reply.code(204).send()
  })
}
