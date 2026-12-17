import cookie from '@fastify/cookie'
import rateLimit from '@fastify/rate-limit'
import Fastify from 'fastify'
import { authRoutes } from './auth.js'
import { ApiError } from './errors.js'

export async function buildApp({ pool, origin, logger = false }) {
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
  await app.register(authRoutes, { prefix: '/api/auth', pool, secureCookies: origin.startsWith('https:') })
  return app
}
