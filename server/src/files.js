import { randomBytes } from 'node:crypto'
import { ApiError } from './errors.js'
import { actorOf, requireUser } from './users.js'

const MB = 1024 * 1024
export const MAX_FILE = 10 * MB
const LIMITS = { id: 2 * MB, note: MAX_FILE, work: MAX_FILE }
const FILES_PER_ACCOUNT = 40

// What a file really is, from its first bytes; the name and the browser's word are not trusted
function kindOf(data) {
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'image/jpeg'
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png'
  if (data.subarray(0, 4).toString('latin1') === 'RIFF' && data.subarray(8, 12).toString('latin1') === 'WEBP') return 'image/webp'
  if (data.subarray(0, 5).toString('latin1') === '%PDF-') return 'application/pdf'
  return null
}

// A file the user uploaded themselves for this purpose, or an error
export async function ownFile(db, userId, fileId, purpose) {
  const [[file]] = await db.execute('SELECT id, name, mime, size FROM files WHERE id = ? AND owner_id = ? AND purpose = ?', [fileId, userId, purpose])
  if (!file) throw new ApiError(400, 'bad_file', 'That file is not yours or does not exist')
  return file
}

// Who may open a file, per purpose. `readers` gets (pool, file, user) and answers true or false.
export async function fileRoutes(app, { pool, storage, readers }) {
  app.addContentTypeParser('application/octet-stream', { parseAs: 'buffer', bodyLimit: MAX_FILE }, (request, body, done) => done(null, body))

  app.post('/files/:purpose', { bodyLimit: MAX_FILE, config: { rateLimit: { max: 300, timeWindow: '1 hour' } } }, async (request, reply) => {
    const { purpose } = request.params
    if (!Object.hasOwn(LIMITS, purpose)) throw new ApiError(404, 'not_found', 'Not found')
    // An account that still waits for approval may send its ID and nothing else
    const user = await requireUser(pool, request, { pending: purpose === 'id' })
    const data = request.body
    const mime = Buffer.isBuffer(data) ? kindOf(data) : null
    if (!mime || (purpose === 'id' && mime === 'application/pdf')) throw new ApiError(400, 'bad_file', 'Send a photo or a PDF')
    if (data.length > LIMITS[purpose]) throw new ApiError(413, 'file_too_big', 'That file is too big')
    const [[{ n }]] = await pool.execute('SELECT COUNT(*) AS n FROM files WHERE owner_id = ?', [user.id])
    if (n >= FILES_PER_ACCOUNT) throw new ApiError(409, 'too_many_files', 'This account has uploaded too many files')
    const id = randomBytes(16).toString('base64url')
    const name = String(request.query.name ?? 'file').replace(/[\p{Cc}/\\]/gu, '').slice(0, 200) || 'file'
    await storage.save(id, data)
    try {
      await pool.execute('INSERT INTO files (id, owner_id, purpose, name, mime, size) VALUES (?, ?, ?, ?, ?, ?)', [id, user.id, purpose, name, mime, data.length])
    } catch (error) {
      await storage.remove([id])
      throw error
    }
    return reply.code(201).send({ id, name, mime, size: data.length })
  })

  app.get('/files/:id', async (request, reply) => {
    const user = await requireUser(pool, request, { pending: true })
    const [[file]] = await pool.execute('SELECT * FROM files WHERE id = ?', [request.params.id])
    // Someone who may not see a file is not told that it exists
    const allowed = file && (file.owner_id === user.id || (user.status === 'verified' && (await readers[file.purpose]?.(file, { ...user, actorId: actorOf(user) }))))
    if (!allowed) throw new ApiError(404, 'not_found', 'Not found')
    const content = file.data ?? (await storage.read(file.id))
    if (!content) throw new ApiError(404, 'not_found', 'Not found')
    return reply
      .header('content-type', file.mime)
      .header('content-length', file.size)
      .header('content-disposition', `inline; filename*=UTF-8''${encodeURIComponent(file.name).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`)
      .header('x-content-type-options', 'nosniff')
      .header('content-security-policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox")
      .send(content)
  })
}
