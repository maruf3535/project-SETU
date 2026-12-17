import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createTeamAccount } from '../src/accounts.js'
import { call, codeOf, ctx, login, sessionOf, setUpTestApp } from './helpers.js'

setUpTestApp()

const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200, 1)])
let count = 0
const signUp = async (name, institution = 'University of Dhaka') => {
  count += 1
  return sessionOf(await call('POST', 'auth/register', { payload: { email: `p${count}@example.com`, password: 'long enough', role: 'student', details: { name, institution, level: 'university' } } }))
}
const upload = (cookies, data = JPEG, purpose = 'id') => call('POST', `files/${purpose}?name=card.jpg`, { payload: data, cookies, headers: { 'content-type': 'application/octet-stream' } })
const submit = async (cookies, idNumber) => call('POST', 'verifications', { cookies, payload: { idNumber, fileId: (await upload(cookies)).json().id } })
const state = async (cookies) => (await call('GET', 'state', { cookies })).json()
const reviewer = async () => login('gov@setu.demo', await createTeamAccount(ctx.pool, 'gov-dhaka', 'gov@setu.demo'))
const decide = (cookies, id, payload) => call('POST', `verifications/${id}/decide`, { cookies, payload })

test('a matching ID is approved and the student becomes verified', async () => {
  const gov = await reviewer()
  const student = await signUp('arif  HOSSAIN')
  assert.equal((await submit(student, ' stu-2026-1041 ')).statusCode, 201)
  assert.equal((await state(student)).me.verification.status, 'pending')
  const [request] = (await state(gov)).idRequests
  assert.deepEqual(request.checks, { number: true, name: true, institution: true, unused: true })
  assert.equal((await decide(gov, request.id, { approve: true })).statusCode, 204)
  const { me } = await state(student)
  assert.deepEqual([me.status, me.verifiedBy], ['verified', 'Dhaka Division Review Team'])
  assert.deepEqual(codeOf(await decide(gov, request.id, { approve: false, reason: 'x' })), [409, 'already_decided'])
})

test('fake cards are flagged: unknown number, someone else’s number, and a number already used', async () => {
  const gov = await reviewer()
  await submit(await signUp('Sajid Karim'), 'STU-2026-9999')
  assert.deepEqual((await state(gov)).idRequests[0].checks, { number: false, name: false, institution: false, unused: true })
  await submit(await signUp('Nayeem Sarker', 'Jahangirnagar University'), 'STU-2026-1058')
  assert.deepEqual((await state(gov)).idRequests[0].checks, { number: true, name: false, institution: false, unused: true })
  await submit(await signUp('Arif Hossain'), 'STU-2026-1041')
  await submit(await signUp('Arif Hossain'), 'STU-2026-1041')
  const [second, first] = (await state(gov)).idRequests
  assert.equal((await decide(gov, first.id, { approve: true })).statusCode, 204)
  assert.equal((await state(gov)).idRequests[0].checks.unused, false)
  assert.deepEqual(codeOf(await decide(gov, second.id, { approve: true })), [409, 'id_in_use'])
})

test('a rejected student sees the reason and can send again', async () => {
  const gov = await reviewer()
  const student = await signUp('Arif Hossain')
  await submit(student, 'STU-2026-9999')
  assert.deepEqual(codeOf(await submit(student, 'STU-2026-1041')), [409, 'already_pending'])
  const { id } = (await state(gov)).idRequests[0]
  assert.deepEqual(codeOf(await decide(gov, id, { approve: false, reason: '  ' })), [400, 'reason_needed'])
  await decide(gov, id, { approve: false, reason: 'Number not found' })
  const { me } = await state(student)
  assert.deepEqual([me.status, me.verification.status, me.verification.reason], ['rejected', 'rejected', 'Number not found'])
  assert.equal((await submit(student, 'STU-2026-1041')).statusCode, 201)
  assert.equal((await state(student)).me.status, 'pending')
})

test('two reviewers deciding at the same moment: only one wins', async () => {
  const gov = await reviewer()
  await submit(await signUp('Arif Hossain'), 'STU-2026-1041')
  const { id } = (await state(gov)).idRequests[0]
  const codes = (await Promise.all([decide(gov, id, { approve: true }), decide(gov, id, { approve: false, reason: 'x' })])).map((r) => r.statusCode)
  assert.deepEqual(codes.sort(), [204, 409])
})

test('only the government desk can decide or see requests', async () => {
  const student = await signUp('Arif Hossain')
  await submit(student, 'STU-2026-1041')
  const [[{ id }]] = await ctx.pool.query('SELECT id FROM verifications')
  assert.deepEqual(codeOf(await decide(student, id, { approve: true })), [403, 'wrong_role'])
  assert.deepEqual(codeOf(await decide({}, id, { approve: true })), [401, 'not_signed_in'])
  assert.equal((await state(student)).idRequests, undefined)
  // Signing up as a reviewer does not open the desk either
  const fake = sessionOf(await call('POST', 'auth/register', { payload: { email: 'g@example.com', password: 'long enough', role: 'government', details: { name: 'G', office: 'O', employeeId: 'E' } } }))
  assert.deepEqual(codeOf(await decide(fake, id, { approve: true })), [403, 'not_verified'])
  assert.equal((await state(fake)).idRequests, undefined)
})

test('an ID photo opens for its owner and the desk, and for nobody else', async () => {
  const gov = await reviewer()
  const student = await signUp('Arif Hossain')
  const { id } = (await upload(student)).json()
  const open = (cookies) => call('GET', `files/${id}`, { cookies })
  const mine = await open(student)
  assert.deepEqual([mine.statusCode, mine.headers['content-type'], mine.rawPayload.equals(JPEG)], [200, 'image/jpeg', true])
  assert.match(mine.headers['content-security-policy'], /sandbox/)
  assert.equal((await open(gov)).statusCode, 200)
  assert.equal((await open(await signUp('Other'))).statusCode, 404)
  assert.equal((await open(await login('c@setu.demo', await createTeamAccount(ctx.pool, 'agrosense', 'c@setu.demo')))).statusCode, 404)
  assert.equal((await open({})).statusCode, 401)
  // Nobody can hand in somebody else's photo
  const thief = await signUp('Thief')
  assert.deepEqual(codeOf(await call('POST', 'verifications', { cookies: thief, payload: { idNumber: 'STU-2026-1041', fileId: id } })), [400, 'bad_file'])
})

test('only real photos of a sensible size are accepted, and pending accounts can send nothing but an ID', async () => {
  const student = await signUp('Arif Hossain')
  assert.deepEqual(codeOf(await upload(student, Buffer.from('<script>alert(1)</script>'))), [400, 'bad_file'])
  assert.deepEqual(codeOf(await upload(student, Buffer.from('%PDF-1.7 hello'))), [400, 'bad_file'])
  assert.deepEqual(codeOf(await upload(student, Buffer.concat([JPEG, Buffer.alloc(2 * 1024 * 1024)]))), [413, 'file_too_big'])
  assert.equal((await upload(student, Buffer.concat([JPEG, Buffer.alloc(11 * 1024 * 1024)]))).statusCode, 413)
  assert.deepEqual(codeOf(await upload(student, JPEG, 'note')), [403, 'not_verified'])
  assert.equal((await upload(student, JPEG, 'other')).statusCode, 404)
})
