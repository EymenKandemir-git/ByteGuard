// Log-in sessions. The browser keeps a long random secret in a cookie that
// page scripts cannot read (HttpOnly); the database keeps only its SHA-256
// fingerprint. Logging out deletes the row, which ends the session at once.
import { createHash, randomBytes } from 'node:crypto'
import { db } from '../db.js'

const DAY = 86_400_000
const days = Number(process.env.SESSION_DAYS ?? 30)
export const COOKIE = 'bg_session'
const fingerprint = (token) => createHash('sha256').update(token).digest('hex')

export const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: days * DAY,
})

export function createSession(userId, userAgent = '') {
  const token = randomBytes(32).toString('base64url')
  db.prepare('INSERT INTO sessions (id, user_id, expires_at, user_agent) VALUES (?, ?, ?, ?)').run(
    fingerprint(token),
    userId,
    Date.now() + days * DAY,
    String(userAgent).slice(0, 200),
  )
  return token
}

export const destroySession = (token) => db.prepare('DELETE FROM sessions WHERE id = ?').run(fingerprint(token))

export function findSession(token) {
  const row = db
    .prepare(
      `SELECT s.id AS sid, s.expires_at AS exp, u.id, u.email, u.display_name AS displayName, u.role, u.recovery_hash IS NOT NULL AS hasRecovery
       FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ?`,
    )
    .get(fingerprint(token))
  if (!row) return null
  if (row.exp < Date.now()) {
    destroySession(token)
    return null
  }
  // Sliding expiry: once half the time is used up, the session is extended.
  let renewed = false
  if (row.exp - Date.now() < (days * DAY) / 2) {
    db.prepare('UPDATE sessions SET expires_at = ? WHERE id = ?').run(Date.now() + days * DAY, row.sid)
    renewed = true
  }
  return { user: { id: row.id, email: row.email, displayName: row.displayName, role: row.role, hasRecovery: Boolean(row.hasRecovery) }, renewed }
}

// Old sessions are removed now and then, so the table does not grow forever.
export const pruneSessions = () => db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now())

// Logs the user out everywhere (after a password change or reset), except the
// session given in keepToken.
export function destroyUserSessions(userId, keepToken = null) {
  if (keepToken) db.prepare('DELETE FROM sessions WHERE user_id = ? AND id != ?').run(userId, fingerprint(keepToken))
  else db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId)
}
