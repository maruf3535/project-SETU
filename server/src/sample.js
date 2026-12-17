import { readFile } from 'node:fs/promises'

const records = JSON.parse(await readFile(new URL('../seed/records.json', import.meta.url), 'utf8'))

// The sample records were written around one day. Their dates move along with today, so a
// deadline that was three weeks away still is.
const DAY = 24 * 60 * 60 * 1000
const daysPassed = () => Math.floor((Date.now() - Date.parse(records.sampleDay)) / DAY)
const shift = (day, by) => day && new Date(Date.parse(day) + by * DAY).toISOString().slice(0, 10)

// Newest first on screen means inserted last
export async function seedSample(db) {
  const by = daysPassed()
  for (const { id, skills, evidence, rating, completed, earned, points, ...content } of records.students) {
    await db.execute('INSERT INTO students (id, content, skills, evidence, rating, completed, earned, points) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [
      id, JSON.stringify(content), JSON.stringify(skills), JSON.stringify(evidence), rating, completed, earned, points,
    ])
  }
  for (const { id, orgId, org, reward, status, solver, submission, rating, applicants, invited, ...content } of records.challenges.toReversed()) {
    const dated = { ...content, postedAt: shift(content.postedAt, by), deadline: shift(content.deadline, by) }
    const sent = submission && { ...submission, at: shift(submission.at, by) }
    await db.execute('INSERT INTO challenges (id, org_id, org, content, reward, status, solver_id, submission, rating) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', [
      id, orgId, org, JSON.stringify(dated), reward, status, solver ?? null, sent ? JSON.stringify(sent) : null, rating ?? null,
    ])
    for (const [kind, list] of [['applied', applicants], ['invited', invited]]) {
      for (const student of list ?? []) await db.execute('INSERT INTO challenge_students (challenge_id, student_id, kind) VALUES (?, ?, ?)', [id, student, kind])
    }
  }
  for (const { id, authorId, rating, ratings, status, ...content } of records.notes.toReversed()) {
    const dated = { ...content, createdAt: shift(content.createdAt, by) }
    await db.execute('INSERT INTO notes (id, author_id, content, status, stars, ratings) VALUES (?, ?, ?, ?, ?, ?)', [id, authorId, JSON.stringify(dated), status, rating * ratings, ratings])
  }
}

export async function clearSample(db) {
  for (const table of ['note_ratings', 'notes', 'challenge_students', 'challenges', 'students']) await db.query(`DELETE FROM ${table}`)
}

export async function seedSampleIfEmpty(db) {
  const [[{ n }]] = await db.query('SELECT (SELECT COUNT(*) FROM students) + (SELECT COUNT(*) FROM notes) AS n')
  if (n === 0) await seedSample(db)
}
