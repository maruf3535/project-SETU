import { createHash } from 'node:crypto'
import { ApiError } from './errors.js'

export const COOKIE = 'setu_session'
export const hashToken = (token) => createHash('sha256').update(token).digest()

// The id an account acts under in shared records: its sample identity, or its own
export const actorOf = (row) => row.persona ?? `u-${row.id}`

// What an account may see about itself
export function ownUser(row) {
  return {
    id: row.id,
    actorId: actorOf(row),
    persona: row.persona,
    isTeam: Boolean(row.is_team),
    email: row.email,
    role: row.role,
    status: row.status,
    name: row.display_name,
    details: row.details,
    profile: row.profile ?? {},
    verifiedBy: row.verified_by,
    verifiedAt: row.verified_at,
  }
}

export async function findSessionUser(pool, request) {
  const token = request.cookies[COOKIE]
  if (!token) return null
  const [rows] = await pool.execute(
    `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP() AND u.status <> 'suspended'`,
    [hashToken(token)],
  )
  return rows[0] ?? null
}

// Every route that changes data starts here. Only verified accounts pass, unless `pending` is allowed.
export async function requireUser(pool, request, { roles, pending = false } = {}) {
  const user = await findSessionUser(pool, request)
  if (!user) throw new ApiError(401, 'not_signed_in', 'You are not signed in')
  if (roles && !roles.includes(user.role)) throw new ApiError(403, 'wrong_role', 'Your account cannot do this')
  if (!pending && user.status !== 'verified') throw new ApiError(403, 'not_verified', 'Your account is not verified yet')
  return user
}
