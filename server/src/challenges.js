import { randomBytes } from 'node:crypto'
import { logActivity } from './activity.js'
import { ApiError } from './errors.js'
import { ownFile } from './files.js'
import { msg } from './messages.js'
import { inTransaction } from './transaction.js'
import { actorOf, requireUser } from './users.js'

const line = (maxLength) => ({ type: 'string', minLength: 1, maxLength, pattern: '\\S' })
const list = (maxLength, maxItems) => ({ type: 'array', minItems: 1, maxItems, uniqueItems: true, items: line(maxLength) })
const postBody = {
  type: 'object',
  required: ['title', 'summary', 'deliverables', 'skills', 'reward', 'deadline', 'formats'],
  properties: {
    title: line(200),
    summary: line(3000),
    deliverables: list(300, 12),
    skills: list(60, 12),
    reward: { type: 'integer', minimum: 500, maximum: 1_000_000 },
    deadline: { type: 'string', format: 'date' },
    formats: { type: 'array', minItems: 1, maxItems: 2, uniqueItems: true, items: { type: 'string', enum: ['solo', 'team'] } },
    mentor: { type: ['string', 'null'], maxLength: 200 },
  },
}
const noteBody = { type: 'object', required: ['note'], properties: { note: line(1000) } }
const studentBody = { type: 'object', required: ['studentId'], properties: { studentId: { type: 'string', maxLength: 40 } } }
const submitBody = {
  type: 'object',
  required: ['note', 'fileIds'],
  properties: { note: line(3000), fileIds: { type: 'array', maxItems: 5, uniqueItems: true, items: { type: 'string', maxLength: 22 } } },
}
const acceptBody = { type: 'object', required: ['rating'], properties: { rating: { type: 'integer', minimum: 1, maximum: 5 } } }

const today = () => new Date().toISOString().slice(0, 10)

// Each viewer gets only what their side of a challenge needs. Before approval a challenge is
// between the company and the government desk; applicants and the work itself stay with the company.
export async function listChallenges(pool, viewer) {
  const [rows] = await pool.query('SELECT * FROM challenges ORDER BY seq DESC')
  const [links] = await pool.query('SELECT * FROM challenge_students ORDER BY seq')
  const me = viewer && actorOf(viewer)
  const desk = viewer?.role === 'government'
  return rows
    .filter((r) => desk || r.org_id === me || !['review', 'returned'].includes(r.status))
    .map((r) => {
      const owner = r.org_id === me
      const solver = r.solver_id !== null && r.solver_id === me
      const of = (kind) => links.filter((l) => l.challenge_id === r.id && l.kind === kind && (owner || l.student_id === me)).map((l) => l.student_id)
      return {
        ...r.content,
        id: r.id,
        orgId: r.org_id,
        org: r.org,
        reward: r.reward,
        status: r.status,
        solver: r.solver_id,
        rating: r.rating,
        applicants: of('applied'),
        invited: of('invited'),
        submission: owner || solver ? r.submission : null,
        revisionNote: owner || solver ? r.revision_note : null,
        reviewNote: owner || desk ? r.review_note : null,
      }
    })
}

export async function canReadWork(pool, file, user) {
  const [[row]] = await pool.execute("SELECT 1 FROM challenges WHERE org_id = ? AND JSON_CONTAINS(submission, JSON_OBJECT('id', ?), '$.files') LIMIT 1", [user.actorId, file.id])
  return Boolean(row)
}

export async function challengeRoutes(app, { pool, changes, push = { later: () => {} } }) {
  // One step of a challenge's life: locks it, checks who is asking and that it is in the right status, then changes it
  // `tell` names who hears about the step, once it is saved. A change that answers false did nothing, so it is not logged.
  function step(path, { role, body, from, mine, tell }, change) {
    app.post(`/challenges/:id/${path}`, body ? { schema: { body } } : {}, async (request, reply) => {
      const user = await requireUser(pool, request, { roles: [role] })
      const me = actorOf(user)
      const done = await inTransaction(pool, async (db) => {
        const [[challenge]] = await db.execute('SELECT * FROM challenges WHERE id = ? FOR UPDATE', [request.params.id])
        if (!challenge || (mine === 'org' && challenge.org_id !== me)) throw new ApiError(404, 'not_found', 'Not found')
        if (mine === 'solver' && challenge.solver_id !== me) throw new ApiError(403, 'wrong_role', 'Someone else is working on this')
        if (challenge.status !== from) throw new ApiError(409, 'wrong_status', `This challenge is ${challenge.status}, not ${from}`)
        const changed = await change(db, { challenge, me, user, body: request.body })
        if (changed !== false) await logActivity(db, user, `challenge.${path === 'accept' ? 'pay' : path}`, { type: 'challenge', id: challenge.id, title: challenge.content.title })
        return { challenge, me, user, body: request.body }
      })
      changes.bump()
      if (tell) {
        const { to, message, url } = tell(done)
        push.later({ ...to, except: user.id }, { ...message, url, tag: `${done.challenge.id}-${path}` })
      }
      return reply.code(204).send()
    })
  }
  // Answers false when the student was already on the list
  async function link(db, challenge, student, kind) {
    const [added] = await db.execute('INSERT IGNORE INTO challenge_students (challenge_id, student_id, kind) VALUES (?, ?, ?)', [challenge.id, student, kind])
    return added.affectedRows > 0
  }
  async function mustExist(db, studentId) {
    const [[student]] = await db.execute('SELECT * FROM students WHERE id = ? FOR UPDATE', [studentId])
    if (!student) throw new ApiError(404, 'not_found', 'No such student')
    return student
  }

  app.post('/challenges', { schema: { body: postBody } }, async (request, reply) => {
    const user = await requireUser(pool, request, { roles: ['industry'] })
    const { title, summary, deliverables, skills, reward, deadline, formats, mentor } = request.body
    if (deadline < today()) throw new ApiError(400, 'deadline_passed', 'The deadline is in the past')
    const id = `ch-${randomBytes(8).toString('hex')}`
    const content = { title: title.trim(), summary: summary.trim(), deliverables, skills, deadline, formats, mentor: mentor || null, postedAt: today(), sentAt: new Date().toISOString() }
    await inTransaction(pool, async (db) => {
      await db.execute('INSERT INTO challenges (id, org_id, org, content, reward) VALUES (?, ?, ?, ?, ?)', [id, actorOf(user), user.display_name, JSON.stringify(content), reward])
      await logActivity(db, user, 'challenge.post', { type: 'challenge', id, title: content.title })
    })
    changes.bump()
    push.later({ role: 'government' }, { ...msg.challengeSent(user.display_name, title.trim()), url: `/government/review/challenge/${id}`, tag: id })
    return reply.code(201).send({ id })
  })

  const company = (c) => `/industry/challenges/${c.id}`
  const student = (c) => `/student/opportunities/${c.id}`
  const org = (c) => ({ actors: [c.org_id] })
  step('approve', { role: 'government', from: 'review', tell: ({ challenge: c }) => ({ to: org(c), message: msg.challengeLive(c.content.title), url: company(c) }) }, (db, { challenge }) => db.execute("UPDATE challenges SET status = 'open' WHERE id = ?", [challenge.id]))
  step('return', { role: 'government', from: 'review', body: noteBody, tell: ({ challenge: c, body }) => ({ to: org(c), message: msg.challengeReturned(body.note.trim()), url: company(c) }) }, (db, { challenge, body }) =>
    db.execute("UPDATE challenges SET status = 'returned', review_note = ? WHERE id = ?", [body.note.trim(), challenge.id]),
  )
  step('apply', { role: 'student', from: 'open', tell: ({ challenge: c, user }) => ({ to: org(c), message: msg.applied(user.display_name, c.content.title), url: company(c) }) }, (db, { challenge, me }) => link(db, challenge, me, 'applied'))
  step('invite', { role: 'industry', mine: 'org', from: 'open', body: studentBody, tell: ({ challenge: c, body }) => ({ to: { actors: [body.studentId] }, message: msg.invited(c.org, c.content.title), url: student(c) }) }, async (db, { challenge, body }) => {
    await mustExist(db, body.studentId)
    return link(db, challenge, body.studentId, 'invited')
  })
  step('assign', { role: 'industry', mine: 'org', from: 'open', body: studentBody, tell: ({ challenge: c, body }) => ({ to: { actors: [body.studentId] }, message: msg.assigned(c.org, c.content.title), url: student(c) }) }, async (db, { challenge, body }) => {
    const [[applied]] = await db.execute("SELECT 1 FROM challenge_students WHERE challenge_id = ? AND student_id = ? AND kind = 'applied'", [challenge.id, body.studentId])
    if (!applied) throw new ApiError(409, 'not_applied', 'This student has not applied')
    await db.execute("UPDATE challenges SET status = 'in_progress', solver_id = ?, revision_note = NULL WHERE id = ?", [body.studentId, challenge.id])
  })
  step('submit', { role: 'student', mine: 'solver', from: 'in_progress', body: submitBody, tell: ({ challenge: c, user }) => ({ to: org(c), message: msg.submitted(user.display_name, c.content.title), url: company(c) }) }, async (db, { challenge, user, body }) => {
    const files = []
    for (const id of body.fileIds) {
      const file = await ownFile(db, user.id, id, 'work')
      files.push({ id: file.id, name: file.name, mime: file.mime })
    }
    await db.execute("UPDATE challenges SET status = 'submitted', submission = ?, revision_note = NULL WHERE id = ?", [JSON.stringify({ note: body.note.trim(), files, at: today() }), challenge.id])
  })
  step('revise', { role: 'industry', mine: 'org', from: 'submitted', body: noteBody, tell: ({ challenge: c, body }) => ({ to: { actors: [c.solver_id] }, message: msg.revise(body.note.trim()), url: student(c) }) }, (db, { challenge, body }) =>
    db.execute("UPDATE challenges SET status = 'in_progress', revision_note = ? WHERE id = ?", [body.note.trim(), challenge.id]),
  )
  // Pays the solver from escrow (demo money) and turns the work into portfolio evidence. The amount is
  // the challenge's own reward, never a number from the browser, and the status check makes it happen once.
  step('accept', { role: 'industry', mine: 'org', from: 'submitted', body: acceptBody, tell: ({ challenge: c }) => ({ to: { actors: [c.solver_id] }, message: msg.paid(c.reward, c.content.title), url: '/student/portfolio' }) }, async (db, { challenge, body }) => {
    const student = await mustExist(db, challenge.solver_id)
    const { title, skills: used } = challenge.content
    const evidence = [{ title, kind: 'challenge', by: { en: `Paid challenge · ${challenge.org}`, bn: `পেইড চ্যালেঞ্জ · ${challenge.org}` } }, ...student.evidence]
    // Paid work proves the skills it needed
    const held = new Map(student.skills.map((s) => [s.name, s]))
    for (const name of used) held.set(name, { level: 'beginner', ...held.get(name), name, verified: true })
    const rating = (Number(student.rating) * student.completed + body.rating) / (student.completed + 1)
    await db.execute('UPDATE students SET completed = completed + 1, earned = earned + ?, rating = ?, skills = ?, evidence = ? WHERE id = ?', [
      challenge.reward, rating.toFixed(1), JSON.stringify([...held.values()]), JSON.stringify(evidence), student.id,
    ])
    await db.execute("UPDATE challenges SET status = 'paid', rating = ? WHERE id = ?", [body.rating, challenge.id])
  })
}
