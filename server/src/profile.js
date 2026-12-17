import { requireUser } from './users.js'

const DIVISIONS = ['dhaka', 'chattogram', 'rajshahi', 'khulna', 'barishal', 'sylhet', 'rangpur', 'mymensingh']
const text = (maxLength) => ({ type: 'string', maxLength })
// Name, institution and ID numbers are not here: they were checked during verification and stay as they were
const body = {
  type: 'object',
  additionalProperties: false,
  properties: {
    email: { type: 'string', format: 'email', maxLength: 254 },
    phone: text(40),
    division: { type: 'string', enum: DIVISIONS },
    district: text(100),
    bio: text(1000),
    photo: { type: ['string', 'null'], maxLength: 80_000, pattern: '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$' },
    privacy: {
      type: 'object',
      additionalProperties: false,
      properties: Object.fromEntries(['public', 'contact', 'rating', 'earnings'].map((k) => [k, { type: 'boolean' }])),
    },
  },
}

export async function profileRoutes(app, { pool, changes }) {
  app.patch('/me/profile', { schema: { body } }, async (request, reply) => {
    const user = await requireUser(pool, request)
    await pool.execute('UPDATE users SET profile = ? WHERE id = ?', [JSON.stringify({ ...(user.profile ?? {}), ...request.body }), user.id])
    changes.bump()
    return reply.code(204).send()
  })
}
