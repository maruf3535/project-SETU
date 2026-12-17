import { randomBytes } from 'node:crypto'
import { logActivity } from './activity.js'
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
// Same keys, in the same order, as NOTE_TAGS in src/components/NoteTags.jsx
const TAGS = ['clear', 'accurate', 'organised', 'examples']
const TAGS_SHOWN = 3
const rateBody = {
  type: 'object',
  required: ['stars'],
  properties: { stars: { type: 'integer', minimum: 1, maximum: 5 }, tags: { type: 'array', maxItems: TAGS.length, uniqueItems: true, items: { type: 'string', enum: TAGS } } },
}
const COMMENT = { min: 2, max: 500 }
const commentBody = { type: 'object', required: ['text'], properties: { text: { type: 'string', maxLength: 2000 } } }
const reportBody = { type: 'object', required: ['reason'], properties: { reason: { type: 'string', enum: ['rude', 'wrong', 'spam', 'personal'] } } }
const decideBody = { type: 'object', required: ['keep'], properties: { keep: { type: 'boolean' } } }

// [['clear', 41], …], the most chosen first
const topTags = (counts) => Object.entries(counts ?? {}).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, TAGS_SHOWN)

// Reviewed notes are for everyone; the others only for their author and the review desk
export async function listNotes(pool, viewer) {
  const me = actorOf(viewer)
  const [rows] = await pool.query('SELECT n.*, f.name AS file_name, f.mime FROM notes n LEFT JOIN files f ON f.id = n.file_id ORDER BY n.seq DESC')
  const [rated] = await pool.execute('SELECT note_id FROM note_ratings WHERE student_id = ?', [me])
  const [counts] = await pool.query("SELECT note_id, COUNT(*) AS n FROM note_comments WHERE status = 'public' GROUP BY note_id")
  const comments = new Map(counts.map((c) => [c.note_id, c.n]))
  // The newest comment someone else wrote on the viewer's own notes, for the notification bell
  const [latest] = await pool.execute(
    `SELECT c.id, c.note_id, c.content FROM note_comments c JOIN notes n ON n.id = c.note_id
     WHERE n.author_id = ? AND c.author_id <> ? AND c.status = 'public' ORDER BY c.created_at, c.seq`,
    [me, me],
  )
  const newest = new Map(latest.map((c) => [c.note_id, { id: c.id, name: c.content.name }]))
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
      tags: topTags(r.tags),
      comments: comments.get(r.id) ?? 0,
      newestComment: newest.get(r.id) ?? null,
      file: r.file_id && { id: r.file_id, name: r.file_name, mime: r.mime },
    }))
  return { notes, ratedNotes: rated.map((r) => `${me}:${r.note_id}`) }
}

// Comments waiting for the government desk, longest wait first
export async function reportedComments(pool) {
  const [rows] = await pool.query(
    `SELECT c.id, c.note_id, c.content, c.created_at, n.content AS note, r.reason, r.created_at AS reported_at
     FROM comment_reports r JOIN note_comments c ON c.id = r.comment_id JOIN notes n ON n.id = c.note_id
     WHERE r.is_open = 1 AND c.status = 'public' ORDER BY r.created_at, c.seq`,
  )
  const byId = new Map()
  for (const r of rows) {
    const item = byId.get(r.id) ?? { id: r.id, noteId: r.note_id, noteTitle: r.note.title, ...r.content, at: r.created_at, reportedAt: r.reported_at, reasons: [] }
    item.reasons.push(r.reason)
    byId.set(r.id, item)
  }
  return [...byId.values()]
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
    await inTransaction(pool, async (db) => {
      await db.execute('INSERT INTO notes (id, author_id, user_id, content, file_id) VALUES (?, ?, ?, ?, ?)', [id, actorOf(user), user.id, JSON.stringify(content), file.id])
      await logActivity(db, user, 'note.upload', { type: 'note', id, title: content.title })
    })
    changes.bump()
    push.later({ role: 'government' }, { ...msg.noteSent(user.display_name, content.title), url: '/government', tag: id })
    return reply.code(201).send({ id })
  })

  app.post('/notes/:id/review', { schema: { body: reviewBody } }, async (request, reply) => {
    const reviewer = await requireUser(pool, request, { roles: ['government'] })
    const { approve, note: reason = '' } = request.body
    if (!approve && !reason.trim()) throw new ApiError(400, 'reason_needed', 'Write what to change')
    const note = await inTransaction(pool, async (db) => {
      const note = await locked(db, request.params.id)
      if (note.status !== 'in_review') throw new ApiError(409, 'already_decided', 'This note is already decided')
      await db.execute('UPDATE notes SET status = ?, review_note = ? WHERE id = ?', [approve ? 'reviewed' : 'rejected', approve ? null : reason.trim(), note.id])
      if (approve) await addPoints(db, note.author_id, APPROVED_POINTS)
      await logActivity(db, reviewer, approve ? 'note.approve' : 'note.return', { type: 'note', id: note.id, title: note.content.title })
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
    const { stars, tags = [] } = request.body
    await inTransaction(pool, async (db) => {
      const note = await locked(db, request.params.id)
      if (note.status !== 'reviewed') throw new ApiError(409, 'wrong_status', 'This note is not public')
      if (note.author_id === me) throw new ApiError(403, 'own_note', 'You cannot rate your own note')
      const [added] = await db.execute('INSERT IGNORE INTO note_ratings (note_id, student_id, stars, tags) VALUES (?, ?, ?, ?)', [note.id, me, stars, JSON.stringify(tags)])
      if (!added.affectedRows) throw new ApiError(409, 'already_rated', 'You already rated this note')
      const counts = { ...note.tags }
      for (const tag of tags) counts[tag] = (counts[tag] ?? 0) + 1
      await db.execute('UPDATE notes SET stars = stars + ?, ratings = ratings + 1, tags = ? WHERE id = ?', [stars, JSON.stringify(counts), note.id])
      await addPoints(db, me, RATED_POINTS)
      await logActivity(db, user, 'note.rate', { type: 'note', id: note.id, title: note.content.title })
    })
    changes.bump()
    return reply.code(204).send()
  })

  // Only a reviewed note has comments. For any other the answer is "not found", so nobody learns it exists.
  async function reviewedNote(db, id, lock = '') {
    const [[note]] = await db.execute(`SELECT * FROM notes WHERE id = ? AND status = 'reviewed' ${lock}`, [id])
    if (!note) throw new ApiError(404, 'not_found', 'Not found')
    return note
  }
  // A comment that can still be seen, with its note
  async function lockedComment(db, id) {
    const [[comment]] = await db.execute("SELECT c.*, n.content AS note FROM note_comments c JOIN notes n ON n.id = c.note_id WHERE c.id = ? AND c.status = 'public' FOR UPDATE OF c", [id])
    if (!comment) throw new ApiError(404, 'not_found', 'Not found')
    return comment
  }
  // The log names the note, never what the comment said
  const logged = (comment) => ({ type: 'comment', id: comment.id, title: comment.note.title })

  app.get('/notes/:id/comments', async (request) => {
    const me = actorOf(await requireUser(pool, request))
    const note = await reviewedNote(pool, request.params.id)
    const [rows] = await pool.execute(
      `SELECT c.*, r.comment_id IS NOT NULL AS reported FROM note_comments c LEFT JOIN comment_reports r ON r.comment_id = c.id AND r.reporter_id = ?
       WHERE c.note_id = ? AND c.status = 'public' ORDER BY c.created_at DESC, c.seq DESC`,
      [me, note.id],
    )
    return { comments: rows.map((c) => ({ ...c.content, id: c.id, at: c.created_at, own: c.author_id === me, byAuthor: c.author_id === note.author_id, reported: Boolean(c.reported) })) }
  })

  app.post('/notes/:id/comments', { schema: { body: commentBody }, config: { rateLimit: { max: 300, timeWindow: '1 hour' } } }, async (request, reply) => {
    const user = await requireUser(pool, request, { roles: ['student', 'teacher'] })
    const me = actorOf(user)
    const text = request.body.text.trim()
    const { length } = [...text]
    if (length < COMMENT.min || length > COMMENT.max) throw new ApiError(400, 'comment_length', 'A comment has 2 to 500 characters')
    const id = `cm-${randomBytes(8).toString('hex')}`
    const note = await inTransaction(pool, async (db) => {
      const note = await reviewedNote(db, request.params.id, 'FOR SHARE')
      const content = { name: user.display_name, role: user.role, initials: initialsOf(user.display_name), text }
      await db.execute('INSERT INTO note_comments (id, note_id, author_id, user_id, content) VALUES (?, ?, ?, ?, ?)', [id, note.id, me, user.id, JSON.stringify(content)])
      await logActivity(db, user, 'comment.add', { type: 'comment', id, title: note.content.title })
      return note
    })
    changes.bump()
    // Nobody is told about their own comment
    if (note.author_id !== me) {
      const to = note.user_id ? { users: [note.user_id] } : { actors: [note.author_id] }
      push.later({ ...to, except: user.id }, { ...msg.commented(user.display_name, note.content.title), url: `/${note.content.authorRole ?? 'student'}/notes?comments=${note.id}`, tag: `${note.id}-comments` })
    }
    return reply.code(201).send({ id })
  })

  app.delete('/comments/:id', async (request, reply) => {
    const user = await requireUser(pool, request, { roles: ['student', 'teacher'] })
    await inTransaction(pool, async (db) => {
      const comment = await lockedComment(db, request.params.id)
      if (comment.author_id !== actorOf(user)) throw new ApiError(403, 'not_your_comment', 'Only its author can delete a comment')
      // The text really goes; the empty row stays (see the migration)
      await db.execute("UPDATE note_comments SET status = 'deleted', content = JSON_SET(content, '$.text', '') WHERE id = ?", [comment.id])
      await logActivity(db, user, 'comment.delete', logged(comment))
    })
    changes.bump()
    return reply.code(204).send()
  })

  // The comment stays public until the desk decides: one report must not silence anyone
  app.post('/comments/:id/report', { schema: { body: reportBody } }, async (request, reply) => {
    const user = await requireUser(pool, request)
    const me = actorOf(user)
    const comment = await inTransaction(pool, async (db) => {
      const comment = await lockedComment(db, request.params.id)
      if (comment.author_id === me) throw new ApiError(403, 'own_comment', 'You cannot report your own comment')
      const [added] = await db.execute('INSERT IGNORE INTO comment_reports (comment_id, reporter_id, user_id, reason) VALUES (?, ?, ?, ?)', [comment.id, me, user.id, request.body.reason])
      if (!added.affectedRows) throw new ApiError(409, 'already_reported', 'You already reported this comment')
      await logActivity(db, user, 'comment.report', logged(comment))
      return comment
    })
    changes.bump()
    push.later({ role: 'government', except: user.id }, { ...msg.commentReported(comment.note.title), url: '/government?tab=comments', tag: comment.id })
    return reply.code(204).send()
  })

  app.post('/comments/:id/decide', { schema: { body: decideBody } }, async (request, reply) => {
    const user = await requireUser(pool, request, { roles: ['government'] })
    const { keep } = request.body
    await inTransaction(pool, async (db) => {
      const comment = await lockedComment(db, request.params.id)
      const [closed] = await db.execute('UPDATE comment_reports SET is_open = 0 WHERE comment_id = ? AND is_open = 1', [comment.id])
      if (!closed.affectedRows) throw new ApiError(409, 'already_decided', 'No open report on this comment')
      if (!keep) await db.execute("UPDATE note_comments SET status = 'removed' WHERE id = ?", [comment.id])
      await logActivity(db, user, keep ? 'comment.keep' : 'comment.remove', logged(comment))
    })
    changes.bump()
    return reply.code(204).send()
  })
}
