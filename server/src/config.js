import { fileURLToPath } from 'node:url'

function required(name) {
  const value = process.env[name]
  if (!value) throw new Error(`Missing environment variable ${name}`)
  return value
}

const dbHost = process.env.DB_HOST ?? '127.0.0.1'

export const config = {
  host: process.env.HOST ?? '127.0.0.1',
  port: Number(process.env.PORT ?? 3200),
  origin: required('APP_ORIGIN'),
  // Where uploaded files are kept. On the live server it must be named: it has to outlive a release.
  filesDir: process.env.NODE_ENV === 'production' ? required('FILES_DIR') : (process.env.FILES_DIR ?? fileURLToPath(new URL('../.files', import.meta.url))),
  db: {
    host: dbHost,
    port: Number(process.env.DB_PORT ?? 3306),
    database: required('DB_NAME'),
    user: required('DB_USER'),
    password: required('DB_PASSWORD'),
    charset: 'utf8mb4',
    timezone: 'Z',
    // MySQL's login key may only be fetched without TLS when the database is on this machine
    allowPublicKeyRetrieval: dbHost === '127.0.0.1',
  },
}
