import assert from 'node:assert/strict'
import { test } from 'node:test'
import { as, call, codeOf, post, setUpTestApp, state, upload, verified } from './helpers.js'

setUpTestApp()

const student = (name = 'Arif Hossain') => verified('student', { name, level: 'university', institution: 'University of Dhaka' })
const find = async (cookies, id) => (await state(cookies)).notes.find((n) => n.id === id)
const points = async (s) => (await state(s.cookies)).points[s.id]
async function share(cookies, changes = {}) {
  const file = (await upload(cookies, 'note', Buffer.from('%PDF-1.4 note'), 'note.pdf')).json()
  const response = await post('notes', cookies, { title: 'Graphs', subject: 'CSE', pages: 3, fileId: file.id, ...changes })
  return { response, file, id: response.json().id }
}

test('a note goes from upload to approval to a rating, with points on the way', async () => {
  const [author, reader, gov] = [await student(), await student('Mitu Roy'), await as('gov-dhaka')]
  const { id, file } = await share(author.cookies)
  assert.equal(await find(reader.cookies, id), undefined)
  assert.equal((await call('GET', `files/${file.id}`, { cookies: reader.cookies })).statusCode, 404)
  assert.equal((await call('GET', `files/${file.id}`, { cookies: gov })).statusCode, 200)
  assert.equal((await post(`notes/${id}/review`, gov, { approve: true })).statusCode, 204)
  assert.equal(await points(author), 50)
  assert.equal((await find(reader.cookies, id)).file.name, 'note.pdf')
  assert.equal((await call('GET', `files/${file.id}`, { cookies: reader.cookies })).statusCode, 200)
  const codes = (await Promise.all([1, 2].map(() => post(`notes/${id}/rate`, reader.cookies, { stars: 4 })))).map((r) => r.statusCode)
  assert.deepEqual(codes.sort(), [204, 409])
  assert.equal(await points(reader), 5)
  const note = await find(author.cookies, id)
  assert.deepEqual([note.rating, note.ratings], [4, 1])
  assert.deepEqual(codeOf(await post(`notes/${id}/rate`, author.cookies, { stars: 5 })), [403, 'own_note'])
})

test('a note sent back shows the reason to its author only', async () => {
  const [author, reader, gov] = [await student(), await student('Mitu Roy'), await as('gov-dhaka')]
  const { id } = await share(author.cookies)
  assert.deepEqual(codeOf(await post(`notes/${id}/review`, gov, { approve: false })), [400, 'reason_needed'])
  await post(`notes/${id}/review`, gov, { approve: false, note: 'Page 2 is blurred' })
  assert.equal((await find(author.cookies, id)).reviewNote, 'Page 2 is blurred')
  assert.equal(await find(reader.cookies, id), undefined)
  assert.equal(await points(author), 0)
  assert.deepEqual(codeOf(await post(`notes/${id}/review`, gov, { approve: true })), [409, 'already_decided'])
})

test('only the right people, with their own files', async () => {
  const [author, other] = [await student(), await student('Mitu Roy')]
  const { id, file } = await share(author.cookies)
  assert.deepEqual(codeOf(await post('notes', other.cookies, { title: 'x', subject: 'x', pages: 1, fileId: file.id })), [400, 'bad_file'])
  assert.equal((await post(`notes/${id}/review`, author.cookies, { approve: true })).statusCode, 403)
  assert.equal((await post(`notes/${id}/rate`, other.cookies, { stars: 5 })).statusCode, 409)
  assert.equal((await share(await as('agrosense'))).response.statusCode, 403)
  assert.equal((await state({})).notes, undefined)
})

test('teachers share notes with their own level', async () => {
  const teacher = await as('teacher-mahbub')
  const { id } = await share(teacher)
  assert.deepEqual([(await find(teacher, id)).level, (await find(teacher, id)).authorRole], ['university', 'teacher'])
})
