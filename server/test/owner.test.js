import assert from 'node:assert/strict'
import { test } from 'node:test'
import { as, call, codeOf, ctx, login, owner, post, setUpTestApp, state, verified } from './helpers.js'

setUpTestApp()

test('the passcode switch starts off, only an owner can change it, and every page sees it', async () => {
  const [boss, gov] = [await owner(), await as('gov-dhaka')]
  assert.equal((await state({})).settings.passcode, false)
  assert.deepEqual(codeOf(await post('owner/settings', gov, { passcode: true })), [403, 'wrong_role'])
  assert.deepEqual(codeOf(await post('owner/settings', {}, { passcode: true })), [401, 'not_signed_in'])
  assert.equal((await post('owner/settings', boss, { passcode: true })).statusCode, 204)
  assert.equal((await state({})).settings.passcode, true)
  assert.equal((await post('owner/settings', boss, { passcode: false })).statusCode, 204)
  assert.equal((await state(gov)).settings.passcode, false)
})

test('owners see the counts and the accounts; nobody else does, and nobody can sign up as an owner', async () => {
  const boss = await owner()
  await verified('student', { name: 'Arif Hossain', level: 'university', institution: 'University of Dhaka' })
  const { control } = await state(boss)
  assert.equal(control.counts.visitors, 1)
  assert.ok(control.users.some((u) => u.role === 'owner'))
  const desk = await state(await as('gov-dhaka'))
  assert.equal(desk.control, undefined)
  assert.equal(desk.people.some((p) => p.role === 'owner'), false, 'owners are not in the public directory')
  const signUp = await call('POST', 'auth/register', { payload: { email: 'x@example.com', password: 'long enough', role: 'owner', details: { name: 'X' } } })
  assert.equal(signUp.statusCode, 400)
})

test('suspend signs the account out and blocks it; lifting it lets it back in; a new password replaces the old one', async () => {
  const boss = await owner()
  const visitor = await verified('student', { name: 'Arif Hossain', level: 'university', institution: 'University of Dhaka' })
  const id = Number(visitor.id.slice(2))
  assert.equal((await post(`owner/users/${id}/suspend`, boss, { suspended: true })).statusCode, 204)
  assert.equal((await state(visitor.cookies)).me, null)
  assert.deepEqual(codeOf(await call('POST', 'auth/login', { payload: { email: visitor.email, password: 'long enough' } })), [403, 'suspended'])
  assert.equal((await post(`owner/users/${id}/suspend`, boss, { suspended: false })).statusCode, 204)
  assert.equal((await state(await login(visitor.email, 'long enough'))).me.status, 'verified')
  const { password } = (await post(`owner/users/${id}/password`, boss)).json()
  assert.match(password, /^[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}$/)
  assert.equal((await call('POST', 'auth/login', { payload: { email: visitor.email, password: 'long enough' } })).statusCode, 401)
  assert.equal((await state(await login(visitor.email, password))).me.status, 'verified')
  const other = await owner()
  const ownerId = (await state(other)).me.id
  assert.deepEqual(codeOf(await post(`owner/users/${ownerId}/suspend`, boss, { suspended: true })), [403, 'owner_account'])
  assert.deepEqual(codeOf(await post(`owner/users/${id}/password`, await as('gov-dhaka'))), [403, 'wrong_role'])
})

test('owners can read the passwords Setu made, never one a visitor chose, and nobody else can', async () => {
  const boss = await owner()
  await as('gov-dhaka', 'desk@setu.demo')
  const visitor = await verified('student', { name: 'Arif Hossain', level: 'university', institution: 'University of Dhaka' })
  const id = visitor.id.slice(2)
  const read = async (cookies) => call('GET', 'owner/passwords', { cookies })
  const [[desk]] = await ctx.pool.execute("SELECT id, shown_password FROM users WHERE email = 'desk@setu.demo'")
  const { passwords } = (await read(boss)).json()
  const gov = await login('desk@setu.demo', passwords[desk.id])
  assert.equal(desk.shown_password.includes(passwords[desk.id]), false, 'the database holds it encrypted')
  assert.equal(passwords[id], undefined)
  assert.deepEqual(codeOf(await read(gov)), [403, 'wrong_role'])
  assert.deepEqual(codeOf(await read({})), [401, 'not_signed_in'])
  const { password } = (await post(`owner/users/${id}/password`, boss)).json()
  assert.equal((await read(boss)).json().passwords[id], password)
})
