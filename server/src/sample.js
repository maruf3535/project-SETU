import { readFile } from 'node:fs/promises'

const records = JSON.parse(await readFile(new URL('../seed/records.json', import.meta.url), 'utf8'))

// The sample records were written around one day. Their dates move along with today, so a
// deadline that was three weeks away still is.
const DAY = 24 * 60 * 60 * 1000
const daysPassed = () => Math.floor((Date.now() - Date.parse(records.sampleDay)) / DAY)
const shift = (day, by) => day && new Date(Date.parse(day) + by * DAY).toISOString().slice(0, 10)

// Newest first on screen means inserted last
export async function seedSample(db, { students, challenges, notes } = records) {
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
  for (const { id, authorId, rating, ratings, status, reviewNote, ...content } of notes.toReversed()) {
    const dated = { ...content, createdAt: shift(content.createdAt, by) }
    await db.execute('INSERT INTO notes (id, author_id, content, status, stars, ratings, review_note) VALUES (?, ?, ?, ?, ?, ?, ?)', [
      id, authorId, JSON.stringify(dated), status, rating * ratings, ratings, reviewNote?.en ?? null,
    ])
  }
}

export async function clearSample(db) {
  for (const table of ['note_ratings', 'notes', 'challenge_students', 'challenges', 'students']) await db.query(`DELETE FROM ${table}`)
}

// Runs on every deploy: adds the sample records the database does not have yet and leaves the others as they are,
// so new sample data arrives without a demo reset and nothing people did is lost
export async function addMissingSample(db) {
  const missing = {}
  for (const table of ['students', 'challenges', 'notes']) {
    const [rows] = await db.query(`SELECT id FROM ${table}`)
    const known = new Set(rows.map((row) => row.id))
    missing[table] = records[table].filter((record) => !known.has(record.id))
  }
  if (!Object.values(missing).some((list) => list.length)) return
  await db.beginTransaction()
  try {
    await seedSample(db, missing)
    await db.commit()
  } catch (error) {
    await db.rollback()
    throw error
  }
}
