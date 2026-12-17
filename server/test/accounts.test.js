import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createTeam, createTeamAccount, resetPassword } from '../src/accounts.js'
import { call, codeOf, ctx, login, sessionOf, setUpTestApp } from './helpers.js'

setUpTestApp()

const state = async (cookies, rev) => (await call('GET', `state${rev ? `?rev=${rev}` : ''}`, { cookies })).json()
const visitor = { email: 'v@example.com', password: 'long enough', role: 'student', details: { name: 'Visitor', level: 'school', institution: 'A School' } }

test('the team gets verified accounts that can sign in, and running it again changes nothing', async () => {
  const team = await createTeam(ctx.pool)
  assert.equal(team.length, 11)
  const gov = team.find((a) => a.email === 'review@setu.demo')
  const { me } = await state(await login(gov.email, gov.password))
  assert.deepEqual([me.role, me.status, me.actorId, me.isTeam], ['government', 'verified', 'gov-dhaka', true])
  assert.ok((await createTeam(ctx.pool)).every((a) => a.password === null))
  assert.equal((await call('POST', 'auth/login', { payload: gov })).statusCode, 200)
})

test('a spare login acts as the same sample identity', async () => {
  const password = await createTeamAccount(ctx.pool, 'agrosense', 'friend@setu.demo')
  assert.equal((await state(await login('friend@setu.demo', password))).me.actorId, 'agrosense')
  await assert.rejects(createTeamAccount(ctx.pool, 'nobody', 'x@setu.demo'), /Unknown identity/)
})

test('a new password ends the old one and its sessions', async () => {
  const old = await createTeamAccount(ctx.pool, 'st-nusrat', 'n@setu.demo')
  const session = await login('n@setu.demo', old)
  const fresh = await resetPassword(ctx.pool, 'n@setu.demo')
  assert.equal((await state(session)).me, null)
  assert.equal((await call('POST', 'auth/login', { payload: { email: 'n@setu.demo', password: old } })).statusCode, 401)
  await login('n@setu.demo', fresh)
})

test('state says when nothing changed, and notices sign-out and changes', async () => {
  const session = sessionOf(await call('POST', 'auth/register', { payload: visitor }))
  const first = await state(session)
  assert.equal(first.me.status, 'pending')
  assert.equal(first.me.actorId, `u-${first.me.id}`)
  assert.deepEqual(await state(session, first.rev), { unchanged: true })
  assert.equal((await state({}, first.rev)).me, null)
  await call('POST', 'auth/register', { payload: { ...visitor, email: 'w@example.com' } })
  assert.equal((await state(session, first.rev)).me.id, first.me.id)
})

test('only a verified account can edit its profile, and not the verified details', async () => {
  const pending = sessionOf(await call('POST', 'auth/register', { payload: visitor }))
  assert.deepEqual(codeOf(await call('PATCH', 'me/profile', { payload: { bio: 'Hi' }, cookies: pending })), [403, 'not_verified'])
  assert.deepEqual(codeOf(await call('PATCH', 'me/profile', { payload: { bio: 'Hi' } })), [401, 'not_signed_in'])
  const session = await login('n@setu.demo', await createTeamAccount(ctx.pool, 'st-nusrat', 'n@setu.demo'))
  assert.equal((await call('PATCH', 'me/profile', { payload: { bio: 'Hi', privacy: { contact: true } }, cookies: session })).statusCode, 204)
  assert.equal((await call('PATCH', 'me/profile', { payload: { name: 'Someone Else', photo: null }, cookies: session })).statusCode, 204)
  const { me } = await state(session)
  assert.deepEqual([me.profile.bio, me.profile.name, me.name], ['Hi', undefined, 'Nusrat Akter'])
  assert.equal((await call('PATCH', 'me/profile', { payload: { photo: 'javascript:alert(1)' }, cookies: session })).statusCode, 400)
})
