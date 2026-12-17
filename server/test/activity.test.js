import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { logActivity } from '../src/activity.js'
import { addMissingSample, clearSample } from '../src/sample.js'
import { as, call, codeOf, ctx, owner, post, setUpTestApp, state, upload, verified } from './helpers.js'

setUpTestApp()

const records = JSON.parse(await readFile(new URL('../seed/records.json', import.meta.url), 'utf8'))
const details = { name: 'Arif Hossain', level: 'university', institution: 'University of Dhaka' }
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(64)])
const ask = (cookies, query) => call('GET', `activity?${new URLSearchParams(query)}`, { cookies })
const log = async (cookies, query = { scope: 'all' }) => (await ask(cookies, query)).json()
const real = async (cookies, query) => (await log(cookies, query)).entries.filter((e) => !e.sample)
const ok = async (response) => assert.ok([200, 201, 204].includes((await response).statusCode), (await response).body)

test('every step is logged once, with the actor and the item, and nothing private', async () => {
  const [boss, gov, org, solver] = [await owner(), await as('gov-dhaka'), await as('agrosense'), await verified('student', details)]
  const later = new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10)
  const { id } = (await post('challenges', org, { title: 'Seed guide', summary: 'PRIVATE-SUMMARY', deliverables: ['Guide'], skills: ['Canva'], reward: 4000, deadline: later, formats: ['solo'] })).json()
  const go = (who, path, payload) => ok(post(`challenges/${id}/${path}`, who, payload))
  await go(gov, 'approve')
  await go(org, 'invite', { studentId: solver.id })
  await go(org, 'invite', { studentId: solver.id }) // again: nothing changes, nothing is logged
  await go(solver.cookies, 'apply')
  await go(solver.cookies, 'apply')
  await go(org, 'assign', { studentId: solver.id })
  await go(solver.cookies, 'submit', { note: 'PRIVATE-WORK', fileIds: [] })
  await go(org, 'revise', { note: 'PRIVATE-REVISION' })
  await go(solver.cookies, 'submit', { note: 'PRIVATE-WORK', fileIds: [] })
  await go(org, 'accept', { rating: 5 })
  await ok(post('challenges/ch-campaign/return', gov, { note: 'PRIVATE-REASON' }))

  const file = (await upload(solver.cookies, 'note', Buffer.from('%PDF-1.4'), 'PRIVATE-NAME.pdf')).json()
  const note = (await post('notes', solver.cookies, { title: 'My note', subject: 'CSE', pages: 1, fileId: file.id })).json().id
  await ok(post(`notes/${note}/review`, gov, { approve: true }))
  await ok(post('notes/nt-nusrat-dp/review', gov, { approve: false, note: 'PRIVATE-REASON' }))
  const reader = await as('st-nusrat')
  await ok(post(`notes/${note}/rate`, reader, { stars: 5, tags: ['clear'] }))
  const gone = (await post(`notes/${note}/comments`, reader, { text: 'PRIVATE-COMMENT' })).json().id
  await ok(call('DELETE', `comments/${gone}`, { cookies: reader }))
  const bad = (await post(`notes/${note}/comments`, reader, { text: 'PRIVATE-COMMENT' })).json().id
  await ok(post(`comments/${bad}/report`, solver.cookies, { reason: 'rude' }))
  await ok(post(`comments/${bad}/decide`, gov, { keep: false }))
  await ok(post('comments/cm-gas-2/decide', gov, { keep: true }))

  const register = (email) => call('POST', 'auth/register', { payload: { email, password: 'PRIVATE-PASSWORD', role: 'student', details: { ...details, phone: '01700-PRIVATE' } } })
  for (const approve of [true, false]) {
    const response = await register(`private-${approve}@example.com`)
    const cookies = { setu_session: response.cookies.find((c) => c.name === 'setu_session').value }
    const photo = (await upload(cookies, 'id', JPEG)).json()
    await ok(post('verifications', cookies, { idNumber: approve ? 'STU-2026-1041' : 'STU-2026-9999', fileId: photo.id }))
    const [request] = (await state(gov)).idRequests
    await ok(post(`verifications/${request.id}/decide`, gov, approve ? { approve } : { approve, reason: 'PRIVATE-REASON' }))
  }

  const userId = solver.id.slice(2)
  for (const suspended of [true, true, false]) await ok(post(`owner/users/${userId}/suspend`, boss, { suspended }))
  for (const passcode of [true, true, false]) await ok(post('owner/settings', boss, { passcode }))

  const entries = (await real(boss)).reverse()
  assert.deepEqual(entries.map((e) => `${e.role} ${e.action}`), [
    'industry challenge.post', 'government challenge.approve', 'industry challenge.invite', 'student challenge.apply', 'industry challenge.assign', 'student challenge.submit',
    'industry challenge.revise', 'student challenge.submit', 'industry challenge.pay', 'government challenge.return', 'student note.upload', 'government note.approve',
    'government note.return', 'student note.rate', 'student comment.add', 'student comment.delete', 'student comment.add', 'student comment.report', 'government comment.remove',
    'government comment.keep', 'government id.approve', 'government id.reject', 'owner account.suspend', 'owner account.unsuspend', 'owner passcode.on', 'owner passcode.off',
  ])
  assert.deepEqual([entries[3].actorId, entries[3].name, entries[3].item], [solver.id, 'Arif Hossain', { type: 'challenge', id, title: 'Seed guide' }])
  const [rows] = await ctx.pool.query('SELECT * FROM activity_log')
  assert.doesNotMatch(JSON.stringify(rows), /PRIVATE|private-|STU-2026|01700|@/)
})

test('a refused or failed action leaves no line, and the line cannot be written outside the transaction', async () => {
  const [boss, org, gov] = [await owner(), await as('agrosense'), await as('gov-dhaka')]
  await post('challenges/ch-campaign/approve', org)
  await post('challenges/ch-photos/approve', gov)
  await post('notes/nt-dbms/comments', org, { text: 'Hello' })
  assert.equal((await real(boss)).length, 0)
  // When the line cannot be saved, the change is not saved either
  await ctx.pool.query('RENAME TABLE activity_log TO activity_log_away')
  try {
    assert.equal((await post('challenges/ch-campaign/approve', gov)).statusCode, 500)
    assert.equal((await post('owner/settings', boss, { passcode: true })).statusCode, 500)
  } finally {
    await ctx.pool.query('RENAME TABLE activity_log_away TO activity_log')
  }
  const after = await state(gov)
  assert.deepEqual([after.challenges.find((c) => c.id === 'ch-campaign').status, after.settings.passcode], ['review', false])
  await assert.rejects(logActivity(ctx.pool, {}, 'x', {}), /transaction/)
})

test('owners see everything, the desk its reviews, everyone else only their own', async () => {
  const [boss, gov, nusrat, org] = [await owner(), await as('gov-dhaka'), await as('st-nusrat'), await as('agrosense')]
  for (const cookies of [gov, nusrat, org]) assert.deepEqual(codeOf(await ask(cookies, { scope: 'all' })), [403, 'wrong_role'])
  for (const cookies of [boss, nusrat, org]) assert.deepEqual(codeOf(await ask(cookies, { scope: 'review' })), [403, 'wrong_role'])
  for (const scope of ['all', 'review', 'own']) assert.equal((await ask({}, { scope })).statusCode, 401)
  assert.equal((await ask(boss, { scope: 'mine' })).statusCode, 400)
  assert.equal((await log(boss)).total, records.activity.length)

  const own = await log(nusrat, { scope: 'own' })
  assert.ok(own.total >= 8 && own.entries.every((e) => e.actorId === 'st-nusrat'))
  // Asking for someone else's lines does not widen it
  assert.equal((await log(nusrat, { scope: 'own', role: 'government' })).total, 0)
  assert.equal((await log(nusrat, { scope: 'own', q: 'Farhana' })).total, 0)

  const desk = await log(gov, { scope: 'review' })
  const hidden = ['note.rate', 'comment.add', 'comment.delete', 'challenge.pay', 'challenge.apply', 'account.suspend', 'passcode.on', 'demo.reset']
  assert.ok(!desk.actions.some((a) => hidden.includes(a)))
  for (const action of hidden) assert.equal((await log(gov, { scope: 'review', action })).total, 0)
  assert.deepEqual([...desk.roles].sort(), ['government', 'industry', 'student', 'teacher'])
})

test('pages of 50 cover everything once, newest first', async () => {
  const boss = await owner()
  const ids = []
  let before
  let pages = 0
  do {
    const page = await log(boss, { scope: 'all', ...(before && { before }) })
    assert.ok(page.entries.length <= 50)
    ids.push(...page.entries.map((e) => [e.at, e.id]))
    before = page.next
    pages += 1
  } while (before)
  assert.deepEqual([pages, ids.length, new Set(ids.map(([, id]) => id)).size], [Math.ceil(records.activity.length / 50), records.activity.length, records.activity.length])
  assert.deepEqual(ids, ids.toSorted(([a, x], [b, y]) => b.localeCompare(a) || y - x))
  assert.equal((await ask(boss, { scope: 'all', before: "1' OR 1" })).statusCode, 400)
})

test('filters: every offered role and action has entries, dates and search work, and near matches fill in', async () => {
  const [boss, gov, teacher] = [await owner(), await as('gov-dhaka'), await as('teacher-kamrul')]
  for (const [cookies, scope] of [[boss, 'all'], [gov, 'review'], [gov, 'own'], [teacher, 'own']]) {
    const { roles, actions } = await log(cookies, { scope })
    for (const role of roles) assert.ok((await log(cookies, { scope, role })).entries.every((e) => e.role === role))
    for (const action of actions) {
      const { total, entries } = await log(cookies, { scope, action })
      assert.ok(total > 0 && entries.every((e) => e.action === action), action)
    }
  }
  const from = new Date(Date.now() - 7 * 864e5).toISOString()
  const week = await log(boss, { scope: 'all', from })
  assert.ok(week.total > 0 && week.total < records.activity.length && week.entries.every((e) => e.at >= from))
  assert.equal((await log(boss, { scope: 'all', to: from })).total, records.activity.length - week.total)
  assert.equal((await ask(boss, { scope: 'all', from: 'yesterday' })).statusCode, 400)
  assert.ok((await log(boss, { scope: 'all', q: 'graph algo' })).total > 0)
  assert.ok((await log(boss, { scope: 'all', q: 'গ্রাফ' })).total > 0)
  assert.equal((await log(boss, { scope: 'all', q: '%' })).total, 0)

  const none = await log(boss, { scope: 'all', role: 'teacher', action: 'challenge.pay' })
  assert.equal(none.total, 0)
  assert.ok(none.near.length && none.near.every((e) => e.role === 'teacher' || e.action === 'challenge.pay'))
  const scoped = await log(teacher, { scope: 'own', action: 'comment.add', to: '2020-01-01T00:00:00Z' })
  assert.ok(scoped.near.length && scoped.near.every((e) => e.actorId === 'teacher-kamrul'))
  assert.deepEqual((await log(boss, { scope: 'all', role: 'teacher', action: 'challenge.pay', q: 'zzzz' })).near, [])
})

test('a reset brings back the sample comments and entries and logs itself', async () => {
  const [boss, nusrat, reader] = [await owner(), await as('st-nusrat'), await verified('student', details)]
  await ok(post('notes/nt-dbms/comments', reader.cookies, { text: 'Hello' }))
  await ok(call('DELETE', 'comments/cm-dbms-1', { cookies: nusrat }))
  await ok(post('notes/nt-dbms/rate', nusrat, { stars: 5, tags: ['clear'] }))
  const before = records.notes.find((n) => n.id === 'nt-dbms').tags.clear
  await ok(post('demo/reset', boss, { confirm: 'RESET' }))
  const { total, entries } = await log(boss)
  assert.deepEqual([total, entries[0].action, entries[0].sample, entries[1].sample], [records.activity.length + 1, 'demo.reset', false, true])
  const { comments } = (await call('GET', 'notes/nt-dbms/comments', { cookies: nusrat })).json()
  assert.deepEqual(comments.map((c) => c.id), ['cm-dbms-3', 'cm-dbms-2', 'cm-dbms-1'])
  assert.deepEqual((await state(nusrat)).notes.find((n) => n.id === 'nt-dbms').tags.find(([t]) => t === 'clear'), ['clear', before])
  const [[{ n }]] = await ctx.pool.query('SELECT COUNT(*) AS n FROM comment_reports')
  assert.equal(n, 3)
})

test('a deploy adds missing comments, entries and tags, and sample times are never in the future', async () => {
  const db = await ctx.pool.getConnection()
  try {
    await db.query("DELETE FROM note_comments WHERE note_id = 'nt-gas'")
    await db.query('DELETE FROM activity_log WHERE id % 3 = 0')
    await db.query("UPDATE notes SET tags = NULL WHERE id = 'nt-gas'")
    await db.query("UPDATE notes SET tags = '{\"clear\": 1}' WHERE id = 'nt-dbms'")
    await addMissingSample(db)
    await addMissingSample(db)
    const one = async (sql) => Object.values((await db.query(sql))[0][0])[0]
    assert.equal(await one('SELECT COUNT(*) FROM note_comments'), records.comments.length)
    assert.equal(await one('SELECT COUNT(*) FROM comment_reports'), 3)
    assert.equal(await one('SELECT COUNT(*) FROM activity_log'), records.activity.length)
    assert.equal(await one("SELECT tags->'$.examples' FROM notes WHERE id = 'nt-gas'"), 36)
    assert.equal(await one("SELECT tags->'$.clear' FROM notes WHERE id = 'nt-dbms'"), 1)
    assert.equal(await one('SELECT (SELECT COUNT(*) FROM activity_log WHERE at > UTC_TIMESTAMP()) + (SELECT COUNT(*) FROM note_comments WHERE created_at > UTC_TIMESTAMP())'), 0)
    await clearSample(db)
    assert.equal(await one('SELECT (SELECT COUNT(*) FROM note_comments) + (SELECT COUNT(*) FROM comment_reports) + (SELECT COUNT(*) FROM activity_log)'), 0)
  } finally {
    db.release()
  }
})
