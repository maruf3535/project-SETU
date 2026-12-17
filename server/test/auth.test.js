import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import mysql from 'mysql2/promise'
import { buildApp } from '../src/app.js'
import { config } from '../src/config.js'
import { migrate } from '../src/migrate.js'

// These tests empty the tables, so they refuse to run on anything but a test database
assert.match(config.db.database, /_test$/)

const student = {
  email: 'Nusrat@Example.com',
  password: 'correct horse',
  role: 'student',
  details: { name: 'Nusrat Akter', level: 'university', institution: 'University of Dhaka', phone: '+880 1700-000000' },
}
let pool
let app

before(async () => {
  await migrate(() => {})
  pool = mysql.createPool(config.db)
})
after(async () => {
  await app?.close()
  await pool?.end()
})
// A new app each time also starts the rate limits from zero
beforeEach(async () => {
  await app?.close()
  await pool.query('DELETE FROM users')
  app = await buildApp({ pool, origin: config.origin })
})

const post = (url, payload, cookies = {}, headers = {}) => app.inject({ method: 'POST', url: `/api/auth/${url}`, payload, cookies, headers })
const me = (cookies) => app.inject({ url: '/api/auth/me', cookies })
const sessionOf = (response) => ({ setu_session: response.cookies.find((c) => c.name === 'setu_session').value })

test('health answers when the database works', async () => {
  const response = await app.inject('/api/health')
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
  const bad = await post('register', { ...student, email: 'a@example.com', details: { ...student.details, level: 'phd', phone: ' ' } })
  assert.deepEqual(bad.json().error.fields, ['level', 'phone'])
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
  await pool.query("UPDATE users SET status = 'suspended'")
  assert.equal((await me(session)).statusCode, 401)
  assert.equal((await post('login', { email: student.email, password: student.password })).statusCode, 403)
  await pool.query("UPDATE users SET status = 'pending'")
  assert.equal((await me(session)).statusCode, 200)
  await pool.query('UPDATE sessions SET expires_at = UTC_TIMESTAMP() - INTERVAL 1 MINUTE')
  assert.equal((await me(session)).statusCode, 401)
})

test('requests from another website are refused', async () => {
  const other = await post('register', student, {}, { origin: 'https://evil.example' })
  assert.deepEqual([other.statusCode, other.json().error.code], [403, 'wrong_origin'])
  assert.equal((await post('register', student, {}, { origin: config.origin })).statusCode, 201)
})

test('too many logins are slowed down', async () => {
  let last
  for (let i = 0; i < 21; i += 1) last = await post('login', {})
  assert.deepEqual([last.statusCode, last.json().error.code], [429, 'too_many_requests'])
})
