import cookie from '@fastify/cookie'
import rateLimit from '@fastify/rate-limit'
import Fastify from 'fastify'
import { activityRoutes } from './activity.js'
import { authRoutes } from './auth.js'
import { canReadWork, challengeRoutes } from './challenges.js'
import { createChanges } from './changes.js'
import { demoRoutes } from './demo.js'
import { ApiError } from './errors.js'
import { fileRoutes } from './files.js'
import { ownerRoutes } from './owner.js'
import { profileRoutes } from './profile.js'
import { createPush } from './push.js'
import { stateRoutes } from './state.js'
import { canReadNote, noteRoutes } from './notes.js'
import { createStudent, studentRoutes } from './students.js'
import { verificationRoutes } from './verifications.js'

export async function buildApp({ pool, origin, storage, logger = false, push: pushOptions = {} }) {
  const app = Fastify({
    logger,
    // nginx on the same machine sends the visitor's real address
    trustProxy: '127.0.0.1',
    bodyLimit: 100 * 1024,
    ajv: { customOptions: { coerceTypes: false } },
  })

  app.setErrorHandler((error, request, reply) => {
    const status = error.statusCode ?? 500
    if (status >= 500) {
      request.log.error(error)
      return reply.code(500).send({ error: { code: 'server_error', message: 'Something went wrong' } })
    }
    if (error instanceof ApiError) return reply.code(status).send({ error: { code: error.code, message: error.message, ...error.extra } })
    const code = error.validation ? 'invalid_input' : status === 429 ? 'too_many_requests' : 'bad_request'
    return reply.code(status).send({ error: { code, message: error.message } })
  })
  app.setNotFoundHandler((request, reply) => reply.code(404).send({ error: { code: 'not_found', message: 'Not found' } }))

  // Other websites must not be able to change data with a visitor's session
  app.addHook('onRequest', async (request) => {
    const from = request.headers.origin
    if (from && from !== origin && !['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
      throw new ApiError(403, 'wrong_origin', 'Request came from another website')
    }
  })
  app.addHook('onSend', async (request, reply) => {
    reply.header('cache-control', 'no-store')
  })

  await app.register(cookie)
  await app.register(rateLimit, { global: false })

  app.get('/api/health', async () => {
    await pool.query('SELECT 1')
    return { ok: true }
  })
  const changes = createChanges()
  const push = createPush({ pool, log: app.log, ...pushOptions })
  app.decorate('push', push)
  await app.register(push.routes, { prefix: '/api' })
  await app.register(authRoutes, { prefix: '/api/auth', pool, changes, secureCookies: origin.startsWith('https:') })
  await app.register(profileRoutes, { prefix: '/api', pool, changes })
  // Besides its owner, a file opens only for the people who need it
  const readers = {
    id: async (file, user) => user.role === 'government',
    note: (file, user) => canReadNote(pool, file, user),
    work: (file, user) => canReadWork(pool, file, user),
  }
  await app.register(fileRoutes, { prefix: '/api', pool, storage, readers })
  await app.register(verificationRoutes, { prefix: '/api', pool, changes, push, onApproved: createStudent })
  await app.register(studentRoutes, { prefix: '/api', pool, changes })
  await app.register(challengeRoutes, { prefix: '/api', pool, changes, push })
  await app.register(noteRoutes, { prefix: '/api', pool, changes, push })
  await app.register(ownerRoutes, { prefix: '/api', pool, changes })
  await app.register(activityRoutes, { prefix: '/api', pool })
  await app.register(demoRoutes, { prefix: '/api', pool, changes, storage })
  await app.register(stateRoutes, { prefix: '/api', pool, changes })
  return app
}
