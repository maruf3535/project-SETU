import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'

// The key is in the server's settings, not in the database, so a copy of the database alone shows nothing.
// Without a key nothing is kept and the accounts page has no passwords to show.
function readKey() {
  const key = Buffer.from(process.env.PASSWORD_VIEW_KEY ?? '', 'base64url')
  return key.length === 32 ? key : null
}

export function sealPassword(password) {
  const key = readKey()
  if (!key) return null
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key, iv)
  const text = Buffer.concat([cipher.update(password, 'utf8'), cipher.final()])
  return Buffer.concat([iv, cipher.getAuthTag(), text])
}

export function openPassword(sealed) {
  const key = readKey()
  if (!key || !sealed) return null
  try {
    const decipher = createDecipheriv('aes-256-gcm', key, sealed.subarray(0, 12))
    decipher.setAuthTag(sealed.subarray(12, 28))
    return Buffer.concat([decipher.update(sealed.subarray(28)), decipher.final()]).toString('utf8')
  } catch {
    // Sealed with an older key
    return null
  }
}
