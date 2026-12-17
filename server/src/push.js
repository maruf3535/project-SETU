import { createHash } from 'node:crypto'
import webpush from 'web-push'
import { ApiError } from './errors.js'
import { requireUser } from './users.js'

// The browsers' own push services. Anything else is refused, so nobody can point the server at another address.
const SERVICES = /^(fcm\.googleapis\.com|jmt17\.google\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/
const BROWSERS_PER_ACCOUNT = 10

function isPushService(endpoint) {
  const url = URL.parse(endpoint)
  return url?.protocol === 'https:' && !url.port && !url.username && SERVICES.test(url.hostname)
}

const hash = (endpoint) => createHash('sha256').update(endpoint).digest()
const subscribeBody = {
  type: 'object',
  required: ['endpoint', 'keys'],
  properties: {
    endpoint: { type: 'string', minLength: 10, maxLength: 1000, pattern: '^https://' },
    keys: {
      type: 'object',
      required: ['p256dh', 'auth'],
      properties: { p256dh: { type: 'string', minLength: 20, maxLength: 200 }, auth: { type: 'string', minLength: 8, maxLength: 100 } },
    },
    lang: { type: 'string', enum: ['en', 'bn'] },
  },
}
const endpointBody = { type: 'object', required: ['endpoint'], properties: { endpoint: { type: 'string', maxLength: 1000 } } }

// Push is optional: without keys in the settings the site works the same, just without notifications.
// `send` can be replaced in tests; by default it hands the message to the browser's push service.
export function createPush({ pool, log = console, keys = process.env, send } = {}) {
  const ready = Boolean(keys.VAPID_PUBLIC_KEY && keys.VAPID_PRIVATE_KEY)
  const deliver =
    send ??
    ((subscription, payload) =>
      webpush.sendNotification(subscription, payload, {
        TTL: 60 * 60 * 24,
        timeout: 10_000,
        urgency: 'high',
        vapidDetails: { subject: keys.VAPID_SUBJECT || 'https://setu.marufrafsan.xyz', publicKey: keys.VAPID_PUBLIC_KEY, privateKey: keys.VAPID_PRIVATE_KEY },
      }))

  // Who an actor id stands for: a sample identity (all team logins that use it) or one account
  async function usersFor({ users = [], actors = [], role, except }) {
    const ids = new Set(users)
    for (const actor of actors) {
      if (!actor) continue
      const own = /^u-(\d+)$/.exec(actor)
      if (own) ids.add(Number(own[1]))
      else for (const row of (await pool.execute('SELECT id FROM users WHERE persona = ?', [actor]))[0]) ids.add(row.id)
    }
    if (role) for (const row of (await pool.execute("SELECT id FROM users WHERE role = ? AND status = 'verified'", [role]))[0]) ids.add(row.id)
    ids.delete(except)
    return [...ids]
  }

  // `message` has en and bn texts ({ title, body }), the page to open and a tag that replaces older
  // notifications about the same thing. Never throws: a failed notification must not fail the action.
  async function notify(to, message) {
    if (!ready && !send) return 0
    try {
      const ids = await usersFor(to)
      if (!ids.length) return 0
      const [rows] = await pool.query('SELECT * FROM push_subscriptions WHERE user_id IN (?)', [ids])
      const results = await Promise.allSettled(
        rows.map(async (row) => {
          const text = message[row.lang] ?? message.en
          const payload = JSON.stringify({ title: text.title, body: text.body ?? '', url: message.url, tag: message.tag })
          try {
            await deliver({ endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } }, payload)
          } catch (error) {
            // The browser unsubscribed or the person blocked notifications: forget this browser
            if ([404, 410].includes(error.statusCode)) await pool.execute('DELETE FROM push_subscriptions WHERE id = ?', [row.id])
            throw error
          }
        }),
      )
      const failed = results.filter((r) => r.status === 'rejected')
      if (failed.length) log.warn({ failed: failed.length, sent: results.length - failed.length, err: failed[0].reason?.message }, 'some push messages failed')
      return results.length - failed.length
    } catch (error) {
      log.error({ err: error.message }, 'push failed')
      return 0
    }
  }

  // Sends after the response: the person who acted never waits for the push services
  const sending = new Set()
  const later = (to, message) => {
    const job = new Promise((resolve) => setImmediate(resolve)).then(() => notify(to, message)).finally(() => sending.delete(job))
    sending.add(job)
  }
  // Resolves when everything handed to `later` so far has been sent
  const idle = () => Promise.all(sending)

  async function routes(app) {
    app.get('/push/key', async () => ({ key: ready ? keys.VAPID_PUBLIC_KEY : null }))

    // Pending accounts may subscribe too: the ID decision is the first thing they wait for
    app.post('/push/subscriptions', { schema: { body: subscribeBody } }, async (request, reply) => {
      const user = await requireUser(pool, request, { pending: true })
      if (!ready && !send) throw new ApiError(503, 'push_off', 'Notifications are not set up on this server')
      const { endpoint, keys: k, lang = 'en' } = request.body
      if (!isPushService(endpoint)) throw new ApiError(400, 'bad_endpoint', 'Not a browser push service')
      await pool.execute(
        `INSERT INTO push_subscriptions (user_id, endpoint, endpoint_hash, p256dh, auth, lang) VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE user_id = VALUES(user_id), p256dh = VALUES(p256dh), auth = VALUES(auth), lang = VALUES(lang)`,
        [user.id, endpoint, hash(endpoint), k.p256dh, k.auth, lang],
      )
      const [rows] = await pool.execute('SELECT id FROM push_subscriptions WHERE user_id = ? ORDER BY id DESC', [user.id])
      const extra = rows.slice(BROWSERS_PER_ACCOUNT).map((r) => r.id)
      if (extra.length) await pool.query('DELETE FROM push_subscriptions WHERE id IN (?)', [extra])
      return reply.code(204).send()
    })

    // Signing out stops this browser getting the account's notifications. Works without a session,
    // because whoever holds the browser's secret endpoint may turn its notifications off.
    app.delete('/push/subscriptions', { schema: { body: endpointBody } }, async (request, reply) => {
      await pool.execute('DELETE FROM push_subscriptions WHERE endpoint_hash = ?', [hash(request.body.endpoint)])
      return reply.code(204).send()
    })
  }

  return { notify, idle, later, routes, ready }
}
