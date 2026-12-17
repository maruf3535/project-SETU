import { requireUser, actorOf } from './users.js'

const LEVEL_LABELS = {
  school: { en: 'School', bn: 'স্কুল' },
  college: { en: 'College', bn: 'কলেজ' },
  university: { en: 'University', bn: 'বিশ্ববিদ্যালয়' },
}

// "Md. Kamrul Hasan" → "KH", the same rule as initialsOf in the frontend
export function initialsOf(name) {
  const words = name.split(/\s+/).filter((w) => w && !/^(md|dr|mr|mrs|ms)\.?$/i.test(w))
  return words.slice(0, 2).map((w) => [...w][0].toUpperCase()).join('') || '?'
}

// A newly verified student starts an empty portfolio
export async function createStudent(db, user) {
  if (user.role !== 'student') return
  const { level, institution } = user.details
  const content = { level, name: user.display_name, initials: initialsOf(user.display_name), university: institution, dept: LEVEL_LABELS[level], available: true }
  await db.execute("INSERT INTO students (id, user_id, content, skills, evidence) VALUES (?, ?, ?, '[]', '[]')", [actorOf(user), user.id, JSON.stringify(content)])
}

export async function studentRoutes(app, { pool, changes }) {
  const body = { type: 'object', required: ['skill'], properties: { skill: { type: 'string', minLength: 1, maxLength: 60, pattern: '\\S' } } }
  // Self-reported until paid work proves it
  app.post('/me/skills', { schema: { body } }, async (request, reply) => {
    const user = await requireUser(pool, request, { roles: ['student'] })
    const skill = request.body.skill.trim()
    await pool.execute(
      `UPDATE students SET skills = JSON_ARRAY_APPEND(skills, '$', JSON_OBJECT('name', ?, 'level', 'beginner', 'verified', CAST('false' AS JSON)))
       WHERE id = ? AND JSON_LENGTH(skills) < 40 AND NOT JSON_CONTAINS(skills, JSON_OBJECT('name', ?))`,
      [skill, actorOf(user), skill],
    )
    changes.bump()
    return reply.code(204).send()
  })
}

// Profile text others may see. Contact details only when the person chose to show them.
export async function listProfiles(pool) {
  const [rows] = await pool.query("SELECT * FROM users WHERE status = 'verified' AND role <> 'owner' ORDER BY id")
  const profiles = {}
  const people = []
  const hidden = new Set()
  for (const row of rows) {
    const id = actorOf(row)
    const { email, phone, ...open } = row.profile ?? {}
    const person = row.role === 'student' || row.role === 'teacher'
    const privacy = { public: true, contact: !person && !row.persona, earnings: row.role !== 'student', ...open.privacy }
    if (row.profile || !row.persona) {
      // The sample identities keep the verification details of their sample profile
      profiles[id] = row.persona ? open : { ...open, verifiedBy: row.verified_by, verifiedAt: row.verified_at }
      // An organisation shows contact details by default, but never the sign-in email nobody agreed to share
      if (privacy.contact) Object.assign(profiles[id], email && { email }, phone && { phone })
    }
    if (!privacy.public) hidden.add(id)
    if (!row.persona && row.role !== 'student' && row.role !== 'government') {
      const { institution, subject, level } = row.details
      people.push({ id, role: row.role, name: row.display_name, institution, subject, level })
    }
  }
  return { profiles, people, hidden }
}

export async function listStudents(pool) {
  const [rows] = await pool.query(
    `SELECT s.*, u.profile FROM students s LEFT JOIN users u ON u.id = s.user_id
     ORDER BY s.user_id IS NULL, IF(s.user_id IS NULL, s.seq, -CAST(s.seq AS SIGNED))`,
  )
  const students = rows.map((r) => ({
    ...r.content,
    id: r.id,
    division: r.profile?.division ?? r.content.division ?? 'dhaka',
    skills: r.skills,
    evidence: r.evidence,
    rating: Number(r.rating),
    completed: r.completed,
    earned: r.earned,
  }))
  return { students, points: Object.fromEntries(rows.map((r) => [r.id, r.points])) }
}
