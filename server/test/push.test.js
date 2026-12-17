import assert from 'node:assert/strict'
import { test } from 'node:test'
import { as, call, codeOf, ctx, post, sessionOf, setUpTestApp, upload, verified } from './helpers.js'

setUpTestApp()

let n = 0
const browser = () => `https://fcm.googleapis.com/fcm/send/${++n}`
const subscribe = (cookies, endpoint, lang = 'en') => post('push/subscriptions', cookies, { endpoint, keys: { p256dh: 'p'.repeat(40), auth: 'a'.repeat(16) }, lang })
// Pushes go out after the response: wait until they are all sent
const settle = () => ctx.app.push.idle()
const sentTo = (endpoint) => ctx.sent.filter((m) => m.endpoint === endpoint)
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200, 1)])

test('only a signed-in account can turn notifications on, and a bad endpoint is refused', async () => {
  assert.deepEqual(codeOf(await subscribe({}, browser())), [401, 'not_signed_in'])
  const gov = await as('gov-dhaka')
  assert.deepEqual(codeOf(await post('push/subscriptions', gov, { endpoint: 'http://evil.example/x', keys: { p256dh: 'p'.repeat(40), auth: 'a'.repeat(16) } })), [400, 'invalid_input'])
  for (const bad of ['https://evil.example/x', 'https://fcm.googleapis.com.evil.example/x', 'https://127.0.0.1/x', 'https://fcm.googleapis.com:8443/x']) assert.deepEqual(codeOf(await subscribe(gov, bad)), [400, 'bad_endpoint'], bad)
  assert.equal((await subscribe(gov, browser())).statusCode, 204)
})

test('an ID goes to every government browser, and the decision goes back to the phone that sent it', async () => {
  const [desk1, desk2] = [browser(), browser()]
  const gov = await as('gov-dhaka')
  await subscribe(gov, desk1)
  await subscribe(await as('gov-dhaka'), desk2, 'bn')
  const phone = browser()
  const judge = sessionOf(await call('POST', 'auth/register', { payload: { email: 'judge@example.com', password: 'long enough', role: 'student', details: { name: 'Arif Hossain', institution: 'University of Dhaka', level: 'university' } } }))
  assert.equal((await subscribe(judge, phone)).statusCode, 204, 'a pending account may subscribe')
  const file = (await upload(judge, 'id', JPEG, 'card.jpg')).json()
  await post('verifications', judge, { idNumber: 'STU-2026-1041', fileId: file.id })
  await settle()
  assert.deepEqual(sentTo(desk1).map((m) => [m.title, m.url]), [['New ID to verify', '/government/ids']])
  assert.equal(sentTo(desk2)[0].title, 'যাচাইয়ের জন্য নতুন আইডি', 'each browser gets its own language')
  assert.equal(sentTo(phone).length, 0)
  const [request] = (await call('GET', 'state', { cookies: gov })).json().idRequests
  await post(`verifications/${request.id}/decide`, gov, { approve: false, reason: 'The photo is blurry' })
  await settle()
  assert.deepEqual(sentTo(phone).map((m) => [m.title, m.body, m.url]), [['Your ID was not accepted', 'The photo is blurry', '/verify']])
})

test('a challenge tells each side about the steps that concern them, never the person who acted', async () => {
  const later = new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10)
  const org = await verified('industry', { org: 'Nodi Robotics Ltd.', license: 'L-1', contact: 'C' })
  const solver = await verified('student', { name: 'Arif Hossain', level: 'university', institution: 'University of Dhaka' })
  const gov = await as('gov-dhaka')
  const [orgPhone, solverPhone, desk] = [browser(), browser(), browser()]
  await subscribe(org.cookies, orgPhone)
  await subscribe(solver.cookies, solverPhone)
  await subscribe(gov, desk)
  const { id } = (await post('challenges', org.cookies, { title: 'Seed guide', summary: 'Write it', deliverables: ['Guide'], skills: ['Canva'], reward: 4000, deadline: later, formats: ['solo'], mentor: null })).json()
  const go = (who, action, body) => post(`challenges/${id}/${action}`, who, body)
  await go(gov, 'approve')
  await go(solver.cookies, 'apply')
  await go(org.cookies, 'assign', { studentId: solver.id })
  const work = (await upload(solver.cookies, 'work', Buffer.from('%PDF-1.4 work'), 'w.pdf')).json()
  await go(solver.cookies, 'submit', { note: 'Done', fileIds: [work.id] })
  await go(org.cookies, 'accept', { rating: 5 })
  await settle()
  assert.deepEqual(sentTo(desk).map((m) => m.title), ['Challenge to review'])
  assert.deepEqual(sentTo(orgPhone).map((m) => m.title), ['Your challenge is live', 'New applicant', 'Work submitted'])
  assert.deepEqual(sentTo(solverPhone).map((m) => [m.title, m.body]), [
    ['The challenge is yours', 'Nodi Robotics Ltd. picked you for “Seed guide”.'],
    ['You were paid', '৳4,000 for “Seed guide”.'],
  ])
})

test('note decisions reach the author; signing a browser out of push or a dead browser stops the messages', async () => {
  const author = await verified('student', { name: 'Mitu Roy', level: 'university', institution: 'University of Dhaka' })
  const gov = await as('gov-dhaka')
  const [phone, gone] = [browser(), browser()]
  await subscribe(author.cookies, phone)
  await subscribe(author.cookies, gone)
  const file = (await upload(author.cookies, 'note', Buffer.from('%PDF-1.4 note'), 'n.pdf')).json()
  const { id } = (await post('notes', author.cookies, { title: 'Graphs', subject: 'CSE', pages: 3, fileId: file.id })).json()
  ctx.sent.length = 0
  // The push service says this browser no longer exists
  const real = ctx.app.push
  await ctx.pool.execute('SELECT 1')
  const failing = async (subscription) => {
    if (subscription.endpoint === gone) throw Object.assign(new Error('gone'), { statusCode: 410 })
  }
  const { createPush } = await import('../src/push.js')
  const push = createPush({ pool: ctx.pool, send: failing, log: { warn() {}, error() {} } })
  assert.equal(await push.notify({ users: [author.cookies && (await call('GET', 'state', { cookies: author.cookies })).json().me.id] }, { en: { title: 'x' }, url: '/' }), 1)
  const [[left]] = await ctx.pool.query('SELECT COUNT(*) AS n FROM push_subscriptions WHERE endpoint = ?', [gone])
  assert.equal(left.n, 0, 'the dead browser is forgotten')
  assert.ok(real)
  await post(`notes/${id}/review`, gov, { approve: true })
  await settle()
  assert.deepEqual(sentTo(phone).map((m) => [m.title, m.url]), [['Your note is live', '/student/notes']])
  assert.equal((await call('DELETE', 'push/subscriptions', { payload: { endpoint: phone } })).statusCode, 204)
  await post(`notes/${id}/review`, gov, { approve: true })
  await settle()
  assert.equal(sentTo(phone).length, 1)
})
