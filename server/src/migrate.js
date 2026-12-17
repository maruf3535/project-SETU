import { readdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import mysql from 'mysql2/promise'
import { config } from './config.js'
import { seedRegistry } from './registry.js'
import { seedSampleIfEmpty } from './sample.js'

const folder = new URL('../migrations/', import.meta.url)

// Runs each new migrations/*.sql file once, in name order. A failed deploy goes back to the
// old code but not the old tables, so migrations must also work with the previous release.
export async function migrate(log = console.log) {
  const db = await mysql.createConnection({ ...config.db, multipleStatements: true })
  try {
    const [[lock]] = await db.query("SELECT GET_LOCK('setu_migrate', 60) AS ok")
    if (lock.ok !== 1) throw new Error('Another migration is still running')
    await db.query('CREATE TABLE IF NOT EXISTS schema_migrations (name VARCHAR(190) PRIMARY KEY, applied_at DATETIME NOT NULL DEFAULT (UTC_TIMESTAMP()))')
    const [rows] = await db.query('SELECT name FROM schema_migrations')
    const applied = new Set(rows.map((row) => row.name))
    const files = (await readdir(folder)).filter((name) => name.endsWith('.sql')).sort()
    for (const name of files) {
      if (applied.has(name)) continue
      await db.query(await readFile(new URL(name, folder), 'utf8'))
      await db.query('INSERT INTO schema_migrations (name) VALUES (?)', [name])
      log(`Applied ${name}`)
    }
    await seedRegistry(db)
    await seedSampleIfEmpty(db)
  } finally {
    await db.end()
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await migrate()
