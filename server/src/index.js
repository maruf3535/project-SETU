import mysql from 'mysql2/promise'
import { buildApp } from './app.js'
import { config } from './config.js'
import { createStorage, tidyStorage } from './storage.js'

const pool = mysql.createPool({ ...config.db, connectionLimit: 5 })
const storage = createStorage(config.filesDir)
const app = await buildApp({ pool, origin: config.origin, storage, logger: true })
await app.listen({ host: config.host, port: config.port })
tidyStorage(pool, storage, app.log).catch((error) => app.log.error({ err: error.message }, 'file storage not tidied'))

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.once(signal, async () => {
    await app.close()
    await pool.end()
  })
}
