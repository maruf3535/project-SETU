import assert from 'node:assert/strict'
import { test } from 'node:test'
import { config } from '../src/config.js'
import { call, ctx, sessionOf, setUpTestApp } from './helpers.js'

setUpTestApp()

const student = {
  email: 'Nusrat@Example.com',
  password: 'correct horse',
  role: 'student',
  details: { name: 'Nusrat Akter', level: 'university', institution: 'University of Dhaka', phone: '+880 1700-000000' },
}

const post = (url, payload, cookies, headers) => call('POST', `auth/${url}`, { payload, cookies, headers })
const me = (cookies) => call('GET', 'auth/me', { cookies })

test('health answers when the database works', async () => {
  const response = await call('GET', 'health')
  assert.deepEqual([response.statusCode, response.json()], [200, { ok: true }])
})

test('register signs the user in as pending and never returns the password', async () => {
  const response = await post('register', student)
  assert.equal(response.statusCode, 201)
  const { user } = response.json()
  assert.equal(user.email, 'nusrat@example.com')
  assert.equal(user.name, 'Nusrat Akter')
  assert.equal(user.status, 'pending')
  assert.deepEqual(user.details, student.details)
  assert.doesNotMatch(response.body, /password|scrypt/)
  const cookie = response.cookies.find((c) => c.name === 'setu_session')
  assert.equal(cookie.httpOnly, true)
  assert.equal(cookie.sameSite, 'Lax')
  assert.equal((await me(sessionOf(response))).json().user.id, user.id)
})

test('a client cannot choose its own status', async () => {
  const response = await post('register', {
    ...student,
    role: 'government',
    status: 'verified',
    details: { name: 'A', office: 'B', employeeId: 'C', phone: 'D', status: 'verified' },
  })
  assert.equal(response.json().user.status, 'pending')
  assert.equal(response.json().user.details.status, undefined)
})

test('register rejects a used email, a short password, a wrong role and bad details', async () => {
  await post('register', student)
  const again = await post('register', { ...student, email: 'nusrat@example.com' })
  assert.deepEqual([again.statusCode, again.json().error.code], [409, 'email_taken'])
  assert.equal((await post('register', { ...student, email: 'a@example.com', password: 'short' })).statusCode, 400)
  assert.equal((await post('register', { ...student, email: 'a@example.com', role: 'admin' })).statusCode, 400)
  const bad = await post('register', { ...student, email: 'a@example.com', details: { ...student.details, level: 'phd', institution: ' ' } })
  assert.deepEqual(bad.json().error.fields, ['level', 'institution'])
})

test('login works with the right password only, and logout ends the session', async () => {
  await post('register', student)
  const wrong = await post('login', { email: student.email, password: 'wrong password' })
  const unknown = await post('login', { email: 'nobody@example.com', password: 'wrong password' })
  assert.equal(wrong.statusCode, 401)
  assert.deepEqual(unknown.json(), wrong.json())
  const ok = await post('login', { email: student.email, password: student.password })
  assert.equal(ok.statusCode, 200)
  const session = sessionOf(ok)
  assert.equal((await me(session)).statusCode, 200)
  assert.equal((await post('logout', undefined, session)).statusCode, 204)
  assert.equal((await me(session)).statusCode, 401)
})

test('no, unknown and expired sessions are refused, and so is a suspended user', async () => {
  assert.equal((await me({})).statusCode, 401)
  assert.equal((await me({ setu_session: 'made-up' })).statusCode, 401)
  const session = sessionOf(await post('register', student))
  await ctx.pool.query("UPDATE users SET status = 'suspended'")
  assert.equal((await me(session)).statusCode, 401)
  assert.equal((await post('login', { email: student.email, password: student.password })).statusCode, 403)
  await ctx.pool.query("UPDATE users SET status = 'pending'")
  assert.equal((await me(session)).statusCode, 200)
  await ctx.pool.query('UPDATE sessions SET expires_at = UTC_TIMESTAMP() - INTERVAL 1 MINUTE')
  assert.equal((await me(session)).statusCode, 401)
})

test('requests from another website are refused', async () => {
  const other = await post('register', student, {}, { origin: 'https://evil.example' })
  assert.deepEqual([other.statusCode, other.json().error.code], [403, 'wrong_origin'])
  assert.equal((await post('register', student, {}, { origin: config.origin })).statusCode, 201)
})

test('a phone number is optional', async () => {
  const { phone: _phone, ...details } = student.details
  assert.equal((await post('register', { ...student, details })).statusCode, 201)
})

test('guessing one account is stopped, while others on the same internet can still sign in', async () => {
  await post('register', student)
  let last
  for (let i = 0; i < 11; i += 1) last = await post('login', { email: 'target@example.com', password: 'guess' })
  assert.deepEqual([last.statusCode, last.json().error.code], [429, 'too_many_requests'])
  assert.equal((await post('login', { email: student.email, password: student.password })).statusCode, 200)
})

test('a whole team can sign up from one internet address', async () => {
  for (let i = 0; i < 31; i += 1) assert.equal((await post('register', { ...student, email: `s${i}@example.com` })).statusCode, 201)
})
