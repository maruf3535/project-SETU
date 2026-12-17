import { createReadStream } from 'node:fs'
import { mkdir, open, readdir, rename, rm, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const ID = /^[A-Za-z0-9_-]{22}$/
const HOUR = 60 * 60 * 1000

// Uploaded files as plain files in one private folder, named by their random id. The web server never
// serves this folder: every file goes out through the API, which checks who is asking.
export function createStorage(dir) {
  const pathOf = (id) => {
    if (!ID.test(id)) throw new Error('Bad file id')
    return join(dir, id)
  }

  return {
    // Written next to its place and then renamed, so a half-written file is never served
    async save(id, data) {
      await mkdir(dir, { recursive: true, mode: 0o700 })
      const path = pathOf(id)
      const part = `${path}.part`
      try {
        await writeFile(part, data, { mode: 0o600, flush: true })
        await rename(part, path)
      } catch (error) {
        await rm(part, { force: true }).catch(() => {})
        throw error
      }
    },

    // A stream, so a large PDF does not sit in memory; null when the file is gone
    async read(id) {
      let handle
      try {
        handle = await open(pathOf(id))
      } catch (error) {
        if (error.code === 'ENOENT') return null
        throw error
      }
      return createReadStream(null, { fd: handle })
    },

    async remove(ids) {
      await Promise.all(ids.map((id) => rm(pathOf(id), { force: true })))
    },

    // Files nobody refers to, left by a crash or a deleted account. New ones are left alone:
    // an upload is on the disk a moment before it is in the database.
    async removeUnused(known) {
      const names = await readdir(dir).catch((error) => (error.code === 'ENOENT' ? [] : Promise.reject(error)))
      let removed = 0
      for (const name of names) {
        const id = name.replace(/\.part$/, '')
        if (!ID.test(id) || (id === name && known.has(id))) continue
        const { mtimeMs } = await stat(join(dir, name))
        if (Date.now() - mtimeMs < HOUR) continue
        await rm(join(dir, name), { force: true })
        removed += 1
      }
      return removed
    },
  }
}

// Runs when the API starts: moves files that are still in the database to the folder, then tidies up
export async function tidyStorage(pool, storage, log) {
  const [waiting] = await pool.query('SELECT id FROM files WHERE data IS NOT NULL')
  for (const { id } of waiting) {
    const [[file]] = await pool.execute('SELECT data FROM files WHERE id = ?', [id])
    if (!file?.data) continue
    await storage.save(id, file.data)
    await pool.execute('UPDATE files SET data = NULL WHERE id = ?', [id])
  }
  const [rows] = await pool.query('SELECT id FROM files')
  const removed = await storage.removeUnused(new Set(rows.map((r) => r.id)))
  if (waiting.length || removed) log.info({ moved: waiting.length, removed }, 'file storage tidied')
}
