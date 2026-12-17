import { createHash, randomBytes } from 'node:crypto'
import { ApiError } from './errors.js'
import { hashPassword, verifyPassword } from './passwords.js'
import { readDetails, ROLES } from './signup.js'

const COOKIE = 'setu_session'
const SESSION_DAYS = 30

const email = { type: 'string', format: 'email', maxLength: 254 }
const password = { type: 'string', minLength: 8, maxLength: 200 }
const registerBody = {
  type: 'object',
  required: ['email', 'password', 'role', 'details'],
  properties: { email, password, role: { type: 'string', enum: ROLES }, details: { type: 'object' } },
}
const loginBody = {
  type: 'object',
  required: ['email', 'password'],
  properties: { email, password: { type: 'string', minLength: 1, maxLength: 200 } },
}

const hashToken = (token) => createHash('sha256').update(token).digest()

function publicUser(row) {
  return { id: row.id, email: row.email, role: row.role, status: row.status, name: row.display_name, details: row.details }
}

export async function authRoutes(app, { pool, secureCookies }) {
  const cookieOptions = { path: '/', httpOnly: true, sameSite: 'lax', secure: secureCookies }
  // Compared against when the email is unknown, so response time does not reveal who has an account
  const dummyHash = await hashPassword(randomBytes(16).toString('hex'))

  async function startSession(reply, userId) {
    const token = randomBytes(32).toString('base64url')
    const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000)
    await pool.execute('DELETE FROM sessions WHERE expires_at < UTC_TIMESTAMP()')
    await pool.execute('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)', [hashToken(token), userId, expires])
    reply.setCookie(COOKIE, token, { ...cookieOptions, expires })
  }

  async function currentUser(request) {
    const token = request.cookies[COOKIE]
    if (!token) return null
    const [rows] = await pool.execute(
      `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP() AND u.status <> 'suspended'`,
      [hashToken(token)],
    )
    return rows[0] ?? null
  }

  // Every new account is `pending`. Nobody becomes verified, or a government reviewer, by signing up.
  app.post('/register', { schema: { body: registerBody }, config: { rateLimit: { max: 30, timeWindow: '1 hour' } } }, async (request, reply) => {
    const { role } = request.body
    const { details, invalid, displayName } = readDetails(role, request.body.details)
    if (invalid.length) throw new ApiError(400, 'invalid_details', 'Some details are missing or not valid', { fields: invalid })
    const passwordHash = await hashPassword(request.body.password)
    let userId
    try {
      const [result] = await pool.execute('INSERT INTO users (email, password_hash, role, display_name, details) VALUES (?, ?, ?, ?, ?)', [
        request.body.email.toLowerCase(),
        passwordHash,
        role,
        displayName,
        JSON.stringify(details),
      ])
      userId = result.insertId
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') throw new ApiError(409, 'email_taken', 'This email already has an account')
      throw error
    }
    await startSession(reply, userId)
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [userId])
    return reply.code(201).send({ user: publicUser(rows[0]) })
  })

  app.post('/login', { schema: { body: loginBody }, config: { rateLimit: { max: 20, timeWindow: '5 minutes' } } }, async (request, reply) => {
    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [request.body.email.toLowerCase()])
    const user = rows[0]
    const matches = await verifyPassword(request.body.password, user?.password_hash ?? dummyHash)
    if (!user || !matches) throw new ApiError(401, 'wrong_login', 'Wrong email or password')
    if (user.status === 'suspended') throw new ApiError(403, 'suspended', 'This account is suspended')
    await startSession(reply, user.id)
    return { user: publicUser(user) }
  })

  app.post('/logout', async (request, reply) => {
    const token = request.cookies[COOKIE]
    if (token) await pool.execute('DELETE FROM sessions WHERE token_hash = ?', [hashToken(token)])
    reply.clearCookie(COOKIE, cookieOptions)
    return reply.code(204).send()
  })

  app.get('/me', async (request) => {
    const user = await currentUser(request)
    if (!user) throw new ApiError(401, 'not_signed_in', 'You are not signed in')
    return { user: publicUser(user) }
  })
}
