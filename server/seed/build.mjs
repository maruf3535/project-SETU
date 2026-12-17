// Copies the sample challenges, students, notes, comments and log entries of the frontend into seed/records.json,
// because the API is deployed without src/. Run after changing that sample data: npm run seed:build
import { writeFile } from 'node:fs/promises'
import { activity } from '../../src/data/demo/activity.js'
import { challenges } from '../../src/data/demo/challenges.js'
import { comments, noteTags } from '../../src/data/demo/noteComments.js'
import { notes } from '../../src/data/demo/notes.js'
import { students } from '../../src/data/demo/talent.js'

// Points of the three sample students, from src/data/demo/studentLevels.js
const { studentLevels } = await import('../../src/data/demo/studentLevels.js')
const points = Object.fromEntries(Object.values(studentLevels).map((l) => [l.studentId, l.points]))

const records = { sampleDay: '2026-10-18', students: students.map((s) => ({ ...s, points: points[s.id] ?? 0 })), challenges, notes: notes.map((n) => ({ ...n, tags: noteTags[n.id] })), comments, activity }
await writeFile(new URL('records.json', import.meta.url), `${JSON.stringify(records, null, 1)}\n`)
console.log(`${students.length} students, ${challenges.length} challenges, ${notes.length} notes, ${comments.length} comments, ${activity.length} log entries`)
