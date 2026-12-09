// Sign up, log in, log out, "who am I?", and the password tools:
// reset with a recovery code, change the password, make a new recovery code.
import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { validateLogin, validatePasswordChange, validateReset, validateSignup } from '../../../app/src/shared/validate.js'
import { db, isConstraintError, transaction } from '../db.js'
import { hashPassword, verifyPassword } from '../lib/password.js'
import { hashRecoveryCode, newRecoveryCode, verifyRecoveryCode } from '../lib/recovery.js'
import { COOKIE, cookieOptions, createSession, destroySession, destroyUserSessions } from '../lib/session.js'
import { requireUser } from '../middleware/auth.js'

const r = Router()

// At most this many tries per 15 minutes from one address (sign-up, log-in, reset, password checks).
const limiter = rateLimit({
  windowMs: 15 * 60_000,
  limit: Number(process.env.AUTH_RATE_LIMIT ?? 20),
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'rate_limited' },
})

// Checked when the e-mail address is unknown, so a wrong address takes as long
// as a wrong password (the answer time does not reveal who has an account).
const DUMMY = await hashPassword('timing-equaliser')

const str = (v) => (typeof v === 'string' ? v : '')
const publicUser = (u) => ({ id: u.id, email: u.email, displayName: u.display_name, role: u.role ?? 'learner', hasRecovery: Boolean(u.recovery_hash) })
const userByEmail = (email) => db.prepare('SELECT * FROM users WHERE email = ?').get(email.trim().toLowerCase())
const userById = (id) => db.prepare('SELECT * FROM users WHERE id = ?').get(id)
const startSession = (res, req, userId) => res.cookie(COOKIE, createSession(userId, req.headers['user-agent']), cookieOptions())

r.post('/signup', limiter, async (req, res) => {
  const b = { email: str(req.body?.email), password: str(req.body?.password), displayName: str(req.body?.displayName) }
  const fields = validateSignup(b)
  if (Object.keys(fields).length) return res.status(400).json({ error: 'validation', fields })
  const email = b.email.trim().toLowerCase()
  const name = b.displayName.trim()
  const recoveryCode = newRecoveryCode()
  const [hash, recoveryHash] = await Promise.all([hashPassword(b.password), hashRecoveryCode(recoveryCode)])
  let user
  try {
    user = transaction(() => {
      // The very first account on a new server becomes the admin (the team's
      // own account). Others can be made admin with: npm run make-admin -- <e-mail>
      const first = db.prepare('SELECT COUNT(*) AS n FROM users').get().n === 0
      const role = first ? 'admin' : 'learner'
      const id = Number(
        db
          .prepare('INSERT INTO users (email, display_name, password_hash, recovery_hash, role) VALUES (?, ?, ?, ?, ?)')
          .run(email, name, hash, recoveryHash, role).lastInsertRowid,
      )
      db.prepare('INSERT INTO byte_profile (user_id, updated_at) VALUES (?, ?)').run(id, Date.now())
      const unlock = db.prepare('INSERT INTO byte_unlocks (user_id, item_id, kind) VALUES (?, ?, ?)')
      unlock.run(id, 'teal', 'color')
      unlock.run(id, 'none', 'accessory')
      return { id, email, display_name: name, role, recovery_hash: recoveryHash }
    })
  } catch (error) {
    if (isConstraintError(error)) return res.status(409).json({ error: 'email_taken', fields: { email: 'email.taken' } })
    throw error
  }
  // The recovery code is shown once and never again (only its hash is kept).
  startSession(res, req, user.id).status(201).json({ user: publicUser(user), recoveryCode })
})

r.post('/login', limiter, async (req, res) => {
  const b = { email: str(req.body?.email), password: str(req.body?.password) }
  const fields = validateLogin(b)
  if (Object.keys(fields).length) return res.status(400).json({ error: 'validation', fields })
  const row = userByEmail(b.email)
  const ok = await verifyPassword(b.password, row?.password_hash ?? DUMMY)
  if (!row || !ok) return res.status(401).json({ error: 'invalid_credentials' })
  startSession(res, req, row.id).json({ user: publicUser(row) })
})

// Forgot password: the recovery code proves who you are. Every other session
// of the account is ended, and a fresh recovery code replaces the used one.
r.post('/recover', limiter, async (req, res) => {
  const b = { email: str(req.body?.email), recoveryCode: str(req.body?.recoveryCode), newPassword: str(req.body?.newPassword) }
  const fields = validateReset(b)
  if (Object.keys(fields).length) return res.status(400).json({ error: 'validation', fields })
  const row = userByEmail(b.email)
  const ok = await verifyRecoveryCode(b.recoveryCode, row?.recovery_hash ?? DUMMY)
  if (!row || !row.recovery_hash || !ok) return res.status(401).json({ error: 'invalid_recovery' })
  const recoveryCode = newRecoveryCode()
  const [hash, recoveryHash] = await Promise.all([hashPassword(b.newPassword), hashRecoveryCode(recoveryCode)])
  db.prepare('UPDATE users SET password_hash = ?, recovery_hash = ? WHERE id = ?').run(hash, recoveryHash, row.id)
  destroyUserSessions(row.id)
  startSession(res, req, row.id).json({ user: publicUser(userById(row.id)), recoveryCode })
})

// Change the password (Settings > Account). Other devices are logged out.
r.post('/password', requireUser, limiter, async (req, res) => {
  const b = { currentPassword: str(req.body?.currentPassword), newPassword: str(req.body?.newPassword) }
  const fields = validatePasswordChange(b, req.user.email)
  if (Object.keys(fields).length) return res.status(400).json({ error: 'validation', fields })
  const row = userById(req.user.id)
  if (!(await verifyPassword(b.currentPassword, row.password_hash))) {
    return res.status(400).json({ error: 'validation', fields: { currentPassword: 'password.wrong' } })
  }
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(await hashPassword(b.newPassword), row.id)
  destroyUserSessions(row.id, req.sessionToken)
  res.json({ ok: true })
})

// A new recovery code (the old one stops working). Needs the password.
r.post('/recovery-code', requireUser, limiter, async (req, res) => {
  const password = str(req.body?.password)
  const row = userById(req.user.id)
  if (!password || !(await verifyPassword(password, row.password_hash))) {
    return res.status(400).json({ error: 'validation', fields: { password: password ? 'password.wrong' : 'password.required' } })
  }
  const recoveryCode = newRecoveryCode()
  db.prepare('UPDATE users SET recovery_hash = ? WHERE id = ?').run(await hashRecoveryCode(recoveryCode), row.id)
  res.json({ recoveryCode })
})

r.post('/logout', (req, res) => {
  if (req.sessionToken) destroySession(req.sessionToken)
  const { maxAge: _unused, ...options } = cookieOptions()
  res.clearCookie(COOKIE, options).status(204).end()
})

r.get('/me', requireUser, (req, res) => res.json({ user: req.user }))

export default r
