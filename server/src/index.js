import mysql from 'mysql2/promise'
import { buildApp } from './app.js'
import { config } from './config.js'

const pool = mysql.createPool({ ...config.db, connectionLimit: 5 })
const app = await buildApp({ pool, origin: config.origin, logger: true })
await app.listen({ host: config.host, port: config.port })

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.once(signal, async () => {
    await app.close()
    await pool.end()
  })
}
