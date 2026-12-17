import assert from 'node:assert/strict'
import { test } from 'node:test'
import { as, call, ctx, owner, post, setUpTestApp, state, upload, verified } from './helpers.js'

setUpTestApp()

test('reset clears what visitors did and keeps the team', async () => {
  const [gov, org] = [await owner(), await as('agrosense')]
  const before = await state(org)
  const visitor = await verified('student', { name: 'Arif Hossain', level: 'university', institution: 'University of Dhaka' })
  const file = (await upload(visitor.cookies, 'note', Buffer.from('%PDF-1.4'))).json()
  await post('notes', visitor.cookies, { title: 'Mine', subject: 'CSE', pages: 1, fileId: file.id })
  await post('challenges/ch-leaflet/accept', org, { rating: 5 })
  await call('PATCH', 'me/profile', { cookies: org, payload: { bio: 'Changed' } })
  assert.equal((await post('demo/reset', gov, { confirm: 'reset' })).statusCode, 400)
  assert.equal((await post('demo/reset', gov, { confirm: 'RESET' })).statusCode, 204)
  const after = await state(org)
  assert.equal(after.run, before.run + 1)
  for (const key of ['challenges', 'students', 'notes', 'people', 'profiles']) assert.deepEqual(after[key], before[key], key)
  assert.equal((await state(visitor.cookies)).me, null)
  const [[{ n }]] = await ctx.pool.query('SELECT COUNT(*) AS n FROM files')
  assert.equal(n, 0)
})

test('only an owner can reset or see the cards, not even the team government desk', async () => {
  const [org, desk, gov] = [await as('agrosense'), await as('gov-dhaka'), await owner()]
  const reviewer = await verified('government', { name: 'R', office: 'O', employeeId: 'G-1' })
  for (const cookies of [org, desk, reviewer.cookies]) {
    assert.equal((await post('demo/reset', cookies, { confirm: 'RESET' })).statusCode, 403)
    assert.equal((await call('GET', 'demo/cards', { cookies })).statusCode, 403)
  }
  const { cards } = (await call('GET', 'demo/cards', { cookies: gov })).json()
  assert.deepEqual([cards.length, cards.filter((c) => c.fake).length], [12, 2])
})
