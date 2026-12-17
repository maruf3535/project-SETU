import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scryptAsync = promisify(scrypt)
const N = 2 ** 15
const r = 8
const p = 3
const KEY_LENGTH = 32

function derive(password, salt, cost) {
  return scryptAsync(password.normalize('NFKC'), salt, KEY_LENGTH, { ...cost, maxmem: 64 * 1024 * 1024 })
}

// Stored as scrypt$N$r$p$salt$key, so the cost can be raised later without breaking old passwords
export async function hashPassword(password) {
  const salt = randomBytes(16)
  const key = await derive(password, salt, { N, r, p })
  return ['scrypt', N, r, p, salt.toString('base64'), key.toString('base64')].join('$')
}

export async function verifyPassword(password, stored) {
  const [, storedN, storedR, storedP, salt, key] = stored.split('$')
  const cost = { N: Number(storedN), r: Number(storedR), p: Number(storedP) }
  return timingSafeEqual(await derive(password, Buffer.from(salt, 'base64'), cost), Buffer.from(key, 'base64'))
}
