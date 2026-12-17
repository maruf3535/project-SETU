import assert from 'node:assert/strict'
import { test } from 'node:test'
import { as, call, codeOf, post, setUpTestApp, state, upload, verified } from './helpers.js'

setUpTestApp()

const later = new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10)
const challenge = { title: 'Seed guide', summary: 'Write it', deliverables: ['Guide'], skills: ['Technical writing', 'Canva'], reward: 4000, deadline: later, formats: ['solo'], mentor: null }
const student = () => verified('student', { name: 'Arif Hossain', level: 'university', institution: 'University of Dhaka' })
const company = () => verified('industry', { org: 'Nodi Robotics Ltd.', license: 'L-1', contact: 'C' })
const find = async (cookies, id) => (await state(cookies)).challenges.find((c) => c.id === id)

test('the whole story: post, approve, apply, assign, submit, revise, submit, pay, portfolio', async () => {
  const [org, gov, solver] = [await company(), await as('gov-dhaka'), await student()]
  const { id } = (await post('challenges', org.cookies, challenge)).json()
  const go = async (who, action, payload) => assert.equal((await post(`challenges/${id}/${action}`, who.cookies ?? who, payload)).statusCode, 204, action)
  assert.equal(await find(solver.cookies, id), undefined)
  assert.equal((await find(gov, id)).status, 'review')
  await go(gov, 'approve')
  await go(solver, 'apply')
  await go(solver, 'apply')
  assert.deepEqual((await find(org.cookies, id)).applicants, [solver.id])
  await go(org, 'assign', { studentId: solver.id })
  const file = (await upload(solver.cookies, 'work', Buffer.from('%PDF-1.4 work'), 'গাইড.pdf')).json()
  await go(solver, 'submit', { note: 'Done', fileIds: [file.id] })
  assert.deepEqual((await find(org.cookies, id)).submission.files, [{ id: file.id, name: 'গাইড.pdf', mime: 'application/pdf' }])
  assert.equal((await call('GET', `files/${file.id}`, { cookies: org.cookies })).statusCode, 200)
  assert.equal((await call('GET', `files/${file.id}`, { cookies: await as('agrosense') })).statusCode, 404)
  await go(org, 'revise', { note: 'Bigger letters' })
  assert.equal((await find(solver.cookies, id)).revisionNote, 'Bigger letters')
  await go(solver, 'submit', { note: 'Done again', fileIds: [] })
  await go(org, 'accept', { rating: 5 })
  const after = (await state(solver.cookies)).students.find((s) => s.id === solver.id)
  assert.deepEqual([after.completed, after.earned, after.rating, after.evidence[0].title], [1, 4000, 5, 'Seed guide'])
  assert.deepEqual(after.skills.map((s) => [s.name, s.verified]), [['Technical writing', true], ['Canva', true]])
})

test('a double tap on pay pays once', async () => {
  const org = await as('agrosense')
  const before = (await state(org)).students.find((s) => s.id === 'st-anika')
  const codes = (await Promise.all([1, 2, 3].map(() => post('challenges/ch-leaflet/accept', org, { rating: 4 })))).map((r) => r.statusCode)
  assert.deepEqual(codes.sort(), [204, 409, 409])
  const after = (await state(org)).students.find((s) => s.id === 'st-anika')
  const { reward } = await find(org, 'ch-leaflet')
  assert.deepEqual([after.earned - before.earned, after.completed - before.completed], [reward, 1])
})

test('nobody can act outside their own part', async () => {
  const [org, rival, gov, solver] = [await as('agrosense'), await company(), await as('gov-dhaka'), await student()]
  const codes = async (requests) => Promise.all(requests.map(async (r) => (await r).statusCode))
  assert.deepEqual(
    await codes([
      post('challenges/ch-campaign/approve', org), // a company cannot approve its own challenge
      post('challenges/ch-campaign/approve', solver.cookies),
      post('challenges/ch-leaflet/accept', rival.cookies, { rating: 5 }), // nor pay from another company's escrow
      post('challenges/ch-leaflet/accept', gov, { rating: 5 }),
      post('challenges/ch-leaf/submit', solver.cookies, { note: 'x', fileIds: [] }), // not the solver
      post('challenges/ch-campaign/apply', solver.cookies), // not open yet
      post('challenges/ch-photos/assign', org, { studentId: solver.id }), // has not applied
      post('challenges', solver.cookies, challenge),
      post('challenges/ch-photos/apply', {}),
    ]),
    [403, 403, 404, 403, 403, 409, 409, 403, 401],
  )
})

test('others do not see applicants, work or unapproved challenges', async () => {
  const solver = await student()
  const guest = await state({})
  for (const list of [guest.challenges, (await state(solver.cookies)).challenges]) {
    assert.ok(list.every((c) => c.applicants.length === 0 && c.submission === null && !['review', 'returned'].includes(c.status)))
  }
  assert.ok((await find(await as('agrosense'), 'ch-leaflet')).submission)
  assert.equal(guest.points, undefined)
})

test('bad challenges are refused', async () => {
  const org = await as('agrosense')
  for (const wrong of [{ reward: 100 }, { reward: '4000' }, { skills: [] }, { title: '  ' }, { deadline: 'soon' }, { formats: ['crowd'] }]) {
    assert.equal((await post('challenges', org, { ...challenge, ...wrong })).statusCode, 400, JSON.stringify(wrong))
  }
  assert.deepEqual(codeOf(await post('challenges', org, { ...challenge, deadline: '2020-01-01' })), [400, 'deadline_passed'])
})

test('sample deadlines move with today', async () => {
  const open = (await state({})).challenges.filter((c) => c.status === 'open')
  assert.ok(open.length >= 3 && open.every((c) => c.deadline > new Date().toISOString().slice(0, 10)))
})

test('skills are self-reported, once each, and contact details stay private', async () => {
  const s = await student()
  await post('me/skills', s.cookies, { skill: 'Canva' })
  await post('me/skills', s.cookies, { skill: 'Canva' })
  await call('PATCH', 'me/profile', { cookies: s.cookies, payload: { phone: '01700', bio: 'Hi' } })
  let guest = await state({})
  assert.deepEqual(guest.students.find((x) => x.id === s.id).skills, [{ name: 'Canva', level: 'beginner', verified: false }])
  assert.deepEqual([guest.profiles[s.id].bio, guest.profiles[s.id].phone], ['Hi', undefined])
  assert.doesNotMatch(JSON.stringify(guest), new RegExp(s.email))
  await call('PATCH', 'me/profile', { cookies: s.cookies, payload: { privacy: { contact: true } } })
  assert.equal((await state({})).profiles[s.id].phone, '01700')
  await call('PATCH', 'me/profile', { cookies: s.cookies, payload: { privacy: { public: false } } })
  guest = await state({})
  assert.equal(guest.students.find((x) => x.id === s.id), undefined)
})
