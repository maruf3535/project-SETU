import { readFile } from 'node:fs/promises'

const records = JSON.parse(await readFile(new URL('../seed/records.json', import.meta.url), 'utf8'))

// The sample records were written around one day. Their dates move along with today, so a
// deadline that was three weeks away still is.
const DAY = 24 * 60 * 60 * 1000
const daysPassed = () => Math.floor((Date.now() - Date.parse(records.sampleDay)) / DAY)
// The same for a moment such as 2026-10-12T09:30, which is in UTC
const shiftTime = (time, by) => new Date(Date.parse(`${time}:00Z`) + by * DAY)
const shift = (day, by) => day && new Date(Date.parse(day) + by * DAY).toISOString().slice(0, 10)

// Newest first on screen means inserted last
export async function seedSample(db, { students, challenges, notes, comments, activity } = records) {
  const by = daysPassed()
  for (const { id, skills, evidence, rating, completed, earned, points, ...content } of students) {
    await db.execute('INSERT INTO students (id, content, skills, evidence, rating, completed, earned, points) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [
      id, JSON.stringify(content), JSON.stringify(skills), JSON.stringify(evidence), rating, completed, earned, points,
    ])
  }
  for (const { id, orgId, org, reward, status, solver, submission, rating, applicants, invited, reviewNote, ...content } of challenges.toReversed()) {
    const dated = { ...content, postedAt: shift(content.postedAt, by), deadline: shift(content.deadline, by) }
    const sent = submission && { ...submission, at: shift(submission.at, by) }
    await db.execute('INSERT INTO challenges (id, org_id, org, content, reward, status, solver_id, submission, rating, review_note) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
      id, orgId, org, JSON.stringify(dated), reward, status, solver ?? null, sent ? JSON.stringify(sent) : null, rating ?? null, reviewNote ?? null,
    ])
    for (const [kind, list] of [['applied', applicants], ['invited', invited]]) {
      for (const student of list ?? []) await db.execute('INSERT INTO challenge_students (challenge_id, student_id, kind) VALUES (?, ?, ?)', [id, student, kind])
    }
  }
  for (const { id, authorId, rating, ratings, status, reviewNote, tags, ...content } of notes.toReversed()) {
    const dated = { ...content, createdAt: shift(content.createdAt, by) }
    await db.execute('INSERT INTO notes (id, author_id, content, status, stars, ratings, review_note, tags) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [
      id, authorId, JSON.stringify(dated), status, rating * ratings, ratings, reviewNote?.en ?? null, tags ? JSON.stringify(tags) : null,
    ])
  }
  for (const { id, noteId, authorId, at, reports, ...content } of comments) {
    await db.execute('INSERT INTO note_comments (id, note_id, author_id, content, created_at) VALUES (?, ?, ?, ?, ?)', [id, noteId, authorId, JSON.stringify(content), shiftTime(at, by)])
    for (const r of reports ?? []) await db.execute('INSERT INTO comment_reports (comment_id, reporter_id, reason, created_at) VALUES (?, ?, ?, ?)', [id, r.by, r.reason, shiftTime(r.at, by)])
  }
  for (const { id, at, actorId, name, role, action, type, itemId, title } of activity) {
    await db.execute('INSERT INTO activity_log (sample_id, at, actor_id, actor_name, actor_role, action, item_type, item_id, item_title, item_title_bn) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
      id, shiftTime(at, by), actorId, name, role, action, type, itemId, title.en ?? title, title.bn ?? null,
    ])
  }
}

export async function clearSample(db) {
  for (const table of ['activity_log', 'comment_reports', 'note_comments', 'note_ratings', 'notes', 'challenge_students', 'challenges', 'students']) await db.query(`DELETE FROM ${table}`)
}

// Runs on every deploy: adds the sample records the database does not have yet and leaves the others as they are,
// so new sample data arrives without a demo reset and nothing people did is lost
export async function addMissingSample(db) {
  const missing = {}
  for (const [list, table, id] of [['students', 'students', 'id'], ['challenges', 'challenges', 'id'], ['notes', 'notes', 'id'], ['comments', 'note_comments', 'id'], ['activity', 'activity_log', 'sample_id']]) {
    const [rows] = await db.query(`SELECT ${id} AS id FROM ${table}`)
    const known = new Set(rows.map((row) => row.id))
    missing[list] = records[list].filter((record) => !known.has(record.id))
  }
  // Sample notes that were there before ratings had tags
  const [plain] = await db.query('SELECT id FROM notes WHERE tags IS NULL')
  const untagged = records.notes.filter((note) => note.tags && plain.some((row) => row.id === note.id))
  if (!untagged.length && !Object.values(missing).some((list) => list.length)) return
  await db.beginTransaction()
  try {
    await seedSample(db, missing)
    for (const note of untagged) await db.execute('UPDATE notes SET tags = ? WHERE id = ?', [JSON.stringify(note.tags), note.id])
    await db.commit()
  } catch (error) {
    await db.rollback()
    throw error
  }
}
