import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, beforeEach } from 'node:test'
import mysql from 'mysql2/promise'
import { createOwner, createTeamAccount } from '../src/accounts.js'
import { buildApp } from '../src/app.js'
import { config } from '../src/config.js'
import { migrate } from '../src/migrate.js'
import { createStorage } from '../src/storage.js'
import { clearSample, seedSample } from '../src/sample.js'
import { createStudent } from '../src/students.js'

// These tests empty the tables, so they refuse to run on anything but a test database
assert.match(config.db.database, /_test$/)

process.env.PASSWORD_VIEW_KEY = Buffer.alloc(32, 7).toString('base64url')

export const ctx = { pool: null, app: null, sent: [] }

export function setUpTestApp() {
  before(async () => {
    await migrate(() => {})
    ctx.pool = mysql.createPool(config.db)
    ctx.dir = await mkdtemp(join(tmpdir(), 'setu-files-'))
    ctx.storage = createStorage(ctx.dir)
  })
  after(async () => {
    await ctx.app?.close()
    await ctx.pool?.end()
    if (ctx.dir) await rm(ctx.dir, { recursive: true, force: true })
  })
  // A new app each time also starts the rate limits from zero
  beforeEach(async () => {
    await ctx.app?.close()
    await ctx.pool.query('DELETE FROM users')
    await clearSample(ctx.pool)
    await seedSample(ctx.pool)
    // A fake push service: tests read what would have been sent from ctx.sent
    ctx.sent = []
    ctx.app = await buildApp({ pool: ctx.pool, origin: config.origin, storage: ctx.storage, push: { send: async (subscription, payload) => ctx.sent.push({ endpoint: subscription.endpoint, ...JSON.parse(payload) }) } })
  })
}

export const call = (method, url, { payload, cookies = {}, headers = {} } = {}) => ctx.app.inject({ method, url: `/api/${url}`, payload, cookies, headers })
export const sessionOf = (response) => ({ setu_session: response.cookies.find((c) => c.name === 'setu_session').value })
export const codeOf = (response) => [response.statusCode, response.json().error?.code]
export const login = async (email, password) => sessionOf(await call('POST', 'auth/login', { payload: { email, password } }))
export const state = async (cookies) => (await call('GET', 'state', { cookies })).json()
export const post = (url, cookies, payload) => call('POST', url, { cookies, payload })
// Signs in a team account with this sample identity
export async function as(persona, email = `${persona}-${Math.random().toString(36).slice(2)}@setu.demo`) {
  return login(email, await createTeamAccount(ctx.pool, persona, email))
}
// A new account, verified directly in the database the way an approval leaves it
export async function verified(role, details, email = `${Math.random().toString(36).slice(2)}@example.com`) {
  const cookies = sessionOf(await call('POST', 'auth/register', { payload: { email, password: 'long enough', role, details } }))
  await ctx.pool.execute("UPDATE users SET status = 'verified', verified_by = 'Desk', verified_at = UTC_TIMESTAMP() WHERE email = ?", [email])
  const [[user]] = await ctx.pool.execute('SELECT * FROM users WHERE email = ?', [email])
  await createStudent(ctx.pool, user)
  return { cookies, id: `u-${user.id}`, email }
}
export const upload = (cookies, purpose, data, name = 'file') => call('POST', `files/${purpose}?name=${encodeURIComponent(name)}`, { payload: data, cookies, headers: { 'content-type': 'application/octet-stream' } })
// Signs in one of the project team's owner accounts
export async function owner(email = `owner-${Math.random().toString(36).slice(2)}@setu.demo`) {
  return login(email, await createOwner(ctx.pool, email, 'Owner'))
}
