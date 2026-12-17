// Team accounts, run on the server:
//   npm run accounts -- create-team               one account per sample identity, plus spares; prints the passwords once
//   npm run accounts -- create-owners             owner1..owner4@setu.demo, the project team's control logins
//   npm run accounts -- create <identity> <email> another login for a sample identity, for example a friend
//   npm run accounts -- reset-password <email>
//   npm run accounts -- list
import { randomInt } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import mysql from 'mysql2/promise'
import { config } from './config.js'
import { hashPassword } from './passwords.js'
import { PERSONAS, SPARES } from './personas.js'
import { sealPassword } from './shownPasswords.js'

// No letters or digits that look alike, because people type these on phones
const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789'
export const newPassword = () => Array.from({ length: 3 }, () => Array.from({ length: 4 }, () => LETTERS[randomInt(LETTERS.length)]).join('')).join('-')

// Returns the password, or null when the email already has an account
export async function createTeamAccount(db, persona, email) {
  const sample = PERSONAS[persona]
  if (!sample) throw new Error(`Unknown identity ${persona}. Use one of: ${Object.keys(PERSONAS).join(', ')}`)
  const password = newPassword()
  const [result] = await db.execute(
    `INSERT IGNORE INTO users (email, password_hash, role, status, display_name, details, persona, is_team, verified_by, verified_at, shown_password)
     VALUES (?, ?, ?, 'verified', ?, ?, ?, 1, ?, UTC_TIMESTAMP(), ?)`,
    [email.toLowerCase(), await hashPassword(password), sample.role, Object.values(sample.details)[0], JSON.stringify(sample.details), persona, 'Dhaka Division Review Team', sealPassword(password)],
  )
  return result.affectedRows ? password : null
}

// The project team's control logins (owner1..owner4@setu.demo). Returns the password, or null if it exists.
export async function createOwner(db, email, name) {
  const password = newPassword()
  const [result] = await db.execute(
    `INSERT IGNORE INTO users (email, password_hash, role, status, display_name, details, is_team, verified_by, verified_at, shown_password)
     VALUES (?, ?, 'owner', 'verified', ?, ?, 1, 'Setu team', UTC_TIMESTAMP(), ?)`,
    [email.toLowerCase(), await hashPassword(password), name, JSON.stringify({ name, office: 'Setu project team' }), sealPassword(password)],
  )
  return result.affectedRows ? password : null
}

export async function createOwners(db, count = 4) {
  const made = []
  for (let i = 1; i <= count; i++) made.push({ email: `owner${i}@setu.demo`, role: 'owner', password: await createOwner(db, `owner${i}@setu.demo`, `Setu owner ${i}`) })
  return made
}

export async function createTeam(db) {
  const wanted = [...Object.entries(PERSONAS).map(([persona, { email }]) => [persona, email]), ...Object.entries(SPARES)]
  const created = []
  for (const [persona, email] of wanted) created.push({ email, role: PERSONAS[persona].role, password: await createTeamAccount(db, persona, email) })
  return created
}

export async function resetPassword(db, email) {
  const password = newPassword()
  const [result] = await db.execute('UPDATE users SET password_hash = ?, shown_password = ? WHERE email = ?', [await hashPassword(password), sealPassword(password), email.toLowerCase()])
  if (!result.affectedRows) throw new Error(`No account with the email ${email}`)
  // Whoever knew the old password is signed out
  await db.execute('DELETE s FROM sessions s JOIN users u ON u.id = s.user_id WHERE u.email = ?', [email.toLowerCase()])
  return password
}

async function main([command, ...args]) {
  const db = await mysql.createConnection(config.db)
  try {
    if (command === 'create-team') console.table((await createTeam(db)).map((a) => ({ ...a, password: a.password ?? '(already exists, unchanged)' })))
    else if (command === 'create-owners') console.table((await createOwners(db)).map((a) => ({ ...a, password: a.password ?? '(already exists, unchanged)' })))
    else if (command === 'create' && args.length === 2) console.log((await createTeamAccount(db, ...args)) ?? 'This email already has an account')
    else if (command === 'reset-password' && args.length === 1) console.log(await resetPassword(db, args[0]))
    else if (command === 'list') console.table((await db.query('SELECT id, email, role, status, display_name, persona, is_team FROM users ORDER BY id'))[0])
    else throw new Error('Use: create-team | create-owners | create <identity> <email> | reset-password <email> | list')
  } finally {
    await db.end()
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
}
