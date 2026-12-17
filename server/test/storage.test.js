import assert from 'node:assert/strict'
import { readdir, readFile, stat, utimes, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { test } from 'node:test'
import { tidyStorage } from '../src/storage.js'
import { call, ctx, owner, post, setUpTestApp, upload, verified } from './helpers.js'

setUpTestApp()

const PDF = Buffer.from('%PDF-1.4 my note')
const student = () => verified('student', { name: 'Arif Hossain', level: 'university', institution: 'University of Dhaka' })
const quiet = { info() {}, error() {} }

test('an upload is a private file on the disk, not in the database, and downloads unchanged', async () => {
  const me = await student()
  const { id } = (await upload(me.cookies, 'note', PDF, 'গাইড.pdf')).json()
  assert.deepEqual(await readFile(join(ctx.dir, id)), PDF)
  assert.equal((await stat(join(ctx.dir, id))).mode & 0o777, 0o600)
  const [[row]] = await ctx.pool.execute('SELECT data, size FROM files WHERE id = ?', [id])
  assert.deepEqual([row.data, row.size], [null, PDF.length])
  const response = await call('GET', `files/${id}`, { cookies: me.cookies })
  assert.deepEqual([response.statusCode, response.headers['content-type'], response.rawPayload.equals(PDF)], [200, 'application/pdf', true])
  await ctx.storage.remove([id])
  assert.equal((await call('GET', `files/${id}`, { cookies: me.cookies })).statusCode, 404)
})

test('older files move out of the database at start and still open; only old unused files are removed', async () => {
  const me = await student()
  const { id } = (await upload(me.cookies, 'note', PDF)).json()
  await ctx.storage.remove([id])
  await ctx.pool.execute('UPDATE files SET data = ? WHERE id = ?', [PDF, id])
  assert.equal((await call('GET', `files/${id}`, { cookies: me.cookies })).rawPayload.equals(PDF), true, 'opens before the move')
  const [old, fresh] = ['o'.repeat(22), 'f'.repeat(22)]
  for (const name of [old, fresh]) await writeFile(join(ctx.dir, name), 'x')
  await utimes(join(ctx.dir, old), new Date(0), new Date(0))
  await tidyStorage(ctx.pool, ctx.storage, quiet)
  const names = await readdir(ctx.dir)
  assert.deepEqual([names.includes(id), names.includes(old), names.includes(fresh)], [true, false, true])
  const [[row]] = await ctx.pool.execute('SELECT data FROM files WHERE id = ?', [id])
  assert.equal(row.data, null)
  assert.equal((await call('GET', `files/${id}`, { cookies: me.cookies })).rawPayload.equals(PDF), true, 'opens after the move')
})

test('a demo reset removes the uploads from the disk too', async () => {
  const { id } = (await upload((await student()).cookies, 'note', PDF)).json()
  assert.equal((await post('demo/reset', await owner(), { confirm: 'RESET' })).statusCode, 204)
  assert.equal((await readdir(ctx.dir)).includes(id), false)
})
