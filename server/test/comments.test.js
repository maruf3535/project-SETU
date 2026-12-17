import assert from 'node:assert/strict'
import { test } from 'node:test'
import { as, call, codeOf, ctx, post, setUpTestApp, state, upload, verified } from './helpers.js'

setUpTestApp()

const student = (name = 'Arif Hossain') => verified('student', { name, level: 'university', institution: 'University of Dhaka' })
const find = async (cookies, id) => (await state(cookies)).notes.find((n) => n.id === id)
const list = async (cookies, id) => (await call('GET', `notes/${id}/comments`, { cookies })).json().comments
const remove = (cookies, id) => call('DELETE', `comments/${id}`, { cookies })
async function share(cookies) {
  const file = (await upload(cookies, 'note', Buffer.from('%PDF-1.4 note'), 'note.pdf')).json()
  return (await post('notes', cookies, { title: 'Graphs', subject: 'CSE', pages: 3, fileId: file.id })).json().id
}
async function comment(cookies, noteId, text = 'Very clear') {
  const response = await post(`notes/${noteId}/comments`, cookies, { text })
  assert.equal(response.statusCode, 201)
  return response.json().id
}

test('students and teachers comment on reviewed notes; newest first, with a count on the note', async () => {
  const [reader, teacher] = [await student(), await as('teacher-mahbub')]
  const before = (await find(reader.cookies, 'nt-dbms')).comments
  await comment(reader.cookies, 'nt-dbms', '  First one  ')
  await comment(teacher, 'nt-dbms', 'দ্বিতীয়')
  const comments = await list(reader.cookies, 'nt-dbms')
  assert.deepEqual(comments.slice(0, 2).map((c) => [c.text, c.name, c.role, c.own]), [['দ্বিতীয়', 'Dr. Mahbubur Rahman', 'teacher', false], ['First one', 'Arif Hossain', 'student', true]])
  assert.ok(comments.every((c, i) => !i || c.at <= comments[i - 1].at))
  assert.equal(comments.length, before + 2)
  assert.equal((await find(reader.cookies, 'nt-dbms')).comments, before + 2)
})

test('a comment has 2 to 500 characters', async () => {
  const { cookies } = await student()
  for (const text of ['', ' a ', 'x'.repeat(501), 'ক'.repeat(501)]) assert.deepEqual(codeOf(await post('notes/nt-dbms/comments', cookies, { text })), [400, 'comment_length'])
  for (const text of ['ok', 'ক'.repeat(500), ` ${'😀'.repeat(500)} `]) await comment(cookies, 'nt-dbms', text)
  assert.equal((await post('notes/nt-dbms/comments', cookies, { text: 5 })).statusCode, 400)
})

test('only students and teachers comment, and only on reviewed notes', async () => {
  const author = await student()
  const id = await share(author.cookies)
  for (const note of [id, 'nt-nusrat-dp', 'nt-nusrat-os', 'nope']) {
    assert.equal((await post(`notes/${note}/comments`, author.cookies, { text: 'Hello' })).statusCode, 404)
    assert.equal((await call('GET', `notes/${note}/comments`, { cookies: author.cookies })).statusCode, 404)
  }
  for (const cookies of [await as('agrosense'), await as('brightpage'), await as('gov-dhaka')]) assert.equal((await post('notes/nt-dbms/comments', cookies, { text: 'Hello' })).statusCode, 403)
  assert.equal((await post('notes/nt-dbms/comments', {}, { text: 'Hello' })).statusCode, 401)
  assert.equal((await call('GET', 'notes/nt-dbms/comments')).statusCode, 401)
  await ctx.pool.execute("UPDATE users SET status = 'pending' WHERE email = ?", [author.email])
  assert.deepEqual(codeOf(await post('notes/nt-dbms/comments', author.cookies, { text: 'Hello' })), [403, 'not_verified'])
})

test('only its author deletes a comment, the text is gone, and a deploy does not bring it back', async () => {
  const [author, other, gov, nusrat] = [await student(), await student('Mitu Roy'), await as('gov-dhaka'), await as('st-nusrat')]
  const id = await comment(author.cookies, 'nt-dbms', 'Secret words')
  // Not even the author of the note
  const onOwnNote = await comment(author.cookies, 'nt-graphs')
  assert.deepEqual(codeOf(await remove(nusrat, onOwnNote)), [403, 'not_your_comment'])
  assert.deepEqual(codeOf(await remove(other.cookies, id)), [403, 'not_your_comment'])
  assert.equal((await remove(gov, id)).statusCode, 403)
  assert.equal((await remove({}, id)).statusCode, 401)
  assert.equal((await remove(author.cookies, id)).statusCode, 204)
  assert.equal((await remove(author.cookies, id)).statusCode, 404)
  assert.ok(!(await list(author.cookies, 'nt-dbms')).some((c) => c.id === id))
  const [[row]] = await ctx.pool.execute('SELECT content FROM note_comments WHERE id = ?', [id])
  assert.doesNotMatch(JSON.stringify(row), /Secret/)

  assert.equal((await remove(nusrat, 'cm-dbms-1')).statusCode, 204)
  const { addMissingSample } = await import('../src/sample.js')
  const db = await ctx.pool.getConnection()
  await addMissingSample(db)
  db.release()
  assert.ok(!(await list(nusrat, 'nt-dbms')).some((c) => c.id === 'cm-dbms-1'))
})

test('a report waits for the government desk, which keeps or removes the comment', async () => {
  const [author, one, two, gov] = [await student(), await student('Mitu Roy'), await as('teacher-mahbub'), await as('gov-dhaka')]
  const id = await comment(author.cookies, 'nt-dbms', 'Buy my notes')
  const report = (cookies, reason = 'spam') => post(`comments/${id}/report`, cookies, { reason })
  const waiting = async () => (await state(gov)).reportedComments.find((c) => c.id === id)
  assert.equal((await state(gov)).reportedComments.length, 2)
  assert.deepEqual(codeOf(await post(`comments/${id}/decide`, gov, { keep: false })), [409, 'already_decided'])
  assert.deepEqual(codeOf(await report(author.cookies)), [403, 'own_comment'])
  assert.equal((await report(one.cookies, 'because')).statusCode, 400)
  assert.equal((await report(one.cookies)).statusCode, 204)
  assert.deepEqual(codeOf(await report(one.cookies)), [409, 'already_reported'])
  assert.equal((await report(two, 'rude')).statusCode, 204)
  assert.deepEqual([(await waiting()).reasons.sort(), (await waiting()).text], [['rude', 'spam'], 'Buy my notes'])
  // Still public while it waits; only the reporter sees that they reported it
  assert.equal((await list(one.cookies, 'nt-dbms')).find((c) => c.id === id).reported, true)
  assert.equal((await list(author.cookies, 'nt-dbms')).find((c) => c.id === id).reported, false)
  assert.equal((await state(one.cookies)).reportedComments, undefined)
  for (const cookies of [author.cookies, one.cookies, two, await as('agrosense')]) assert.equal((await post(`comments/${id}/decide`, cookies, { keep: true })).statusCode, 403)

  assert.equal((await post(`comments/${id}/decide`, gov, { keep: true })).statusCode, 204)
  assert.equal(await waiting(), undefined)
  assert.ok((await list(one.cookies, 'nt-dbms')).some((c) => c.id === id))
  // Someone new may report it again, and this time it goes
  assert.equal((await report((await student('Third Person')).cookies)).statusCode, 204)
  const codes = (await Promise.all([1, 2].map(() => post(`comments/${id}/decide`, gov, { keep: false })))).map((r) => r.statusCode)
  assert.deepEqual([codes.includes(204), codes.filter((c) => c === 204).length], [true, 1])
  assert.ok(!(await list(one.cookies, 'nt-dbms')).some((c) => c.id === id))
  assert.equal((await remove(author.cookies, id)).statusCode, 404)
})

test('the author of the note is told about comments of others, in the bell and as a notification', async () => {
  const [author, reader, gov] = [await student(), await student('Mitu Roy'), await as('gov-dhaka')]
  const id = await share(author.cookies)
  await post(`notes/${id}/review`, gov, { approve: true })
  const key = { p256dh: 'p'.repeat(40), auth: 'a'.repeat(20) }
  await post('push/subscriptions', author.cookies, { endpoint: 'https://fcm.googleapis.com/fcm/send/author', keys: key, lang: 'en' })
  await post('push/subscriptions', reader.cookies, { endpoint: 'https://fcm.googleapis.com/fcm/send/reader', keys: key, lang: 'bn' })
  await ctx.app.push.idle()
  ctx.sent.length = 0
  const first = await comment(reader.cookies, id)
  await comment(author.cookies, id, 'Thank you')
  await ctx.app.push.idle()
  assert.deepEqual(ctx.sent.map((m) => [m.endpoint.split('/').pop(), m.title, m.body, m.url]), [['author', 'New comment on your note', 'Mitu Roy commented on “Graphs”.', `/student/notes?comments=${id}`]])
  assert.deepEqual((await find(author.cookies, id)).newestComment, { id: first, name: 'Mitu Roy' })
  assert.equal((await find(reader.cookies, id)).newestComment, null)
})

test('tags chosen with a rating are saved and the most chosen show on the note', async () => {
  const [author, a, b, gov] = [await student(), await student('A Roy'), await student('B Roy'), await as('gov-dhaka')]
  const id = await share(author.cookies)
  await post(`notes/${id}/review`, gov, { approve: true })
  assert.equal((await post(`notes/${id}/rate`, a.cookies, { stars: 5, tags: ['funny'] })).statusCode, 400)
  assert.equal((await post(`notes/${id}/rate`, a.cookies, { stars: 5, tags: ['examples', 'clear'] })).statusCode, 204)
  assert.equal((await post(`notes/${id}/rate`, b.cookies, { stars: 4, tags: ['examples'] })).statusCode, 204)
  assert.deepEqual((await find(author.cookies, id)).tags, [['examples', 2], ['clear', 1]])
  // A page that is still open from the previous release sends no tags
  const { cookies } = await student('C Roy')
  assert.equal((await post(`notes/${id}/rate`, cookies, { stars: 4 })).statusCode, 204)
  const [[row]] = await ctx.pool.execute('SELECT tags FROM note_ratings WHERE note_id = ? AND student_id = ?', [id, a.id])
  assert.deepEqual(row.tags, ['examples', 'clear'])
  assert.equal((await find(cookies, 'nt-newton')).tags.length, 3)
})
