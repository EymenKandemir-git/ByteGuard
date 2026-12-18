// Sign up, log in, log out, "who am I?", and the password tools:
// reset with a recovery code, change the password, make a new recovery code.
import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { createHash, randomBytes } from 'node:crypto'
import {
  passwordProblem,
  validateForgot,
  validateLogin,
  validateNewPassword,
  validatePasswordChange,
  validateReset,
  validateSignup,
} from '../../../app/src/shared/validate.js'
import { db, isConstraintError, transaction } from '../db.js'
import { mailEnabled, sendResetMail } from '../lib/mail.js'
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
  const updated = transaction(() => {
    const res = db
      .prepare('UPDATE users SET password_hash = ?, recovery_hash = ? WHERE id = ? AND recovery_hash = ?')
      .run(hash, recoveryHash, row.id, row.recovery_hash)
    if (res.changes !== 1) return false
    db.prepare('DELETE FROM password_resets WHERE user_id = ?').run(row.id)
    destroyUserSessions(row.id)
    return true
  })
  if (!updated) return res.status(401).json({ error: 'invalid_recovery' })
  startSession(res, req, row.id).json({ user: publicUser(userById(row.id)), recoveryCode })
})

// ---------- "Forgot password" by e-mail ----------
const RESET_MINUTES = 30
const fingerprint = (token) => createHash('sha256').update(token).digest('hex')
// The address the e-mailed link points to: APP_URL in .env, else the website that asked.
const appUrl = (req) => (process.env.APP_URL ?? req.headers.origin ?? 'http://localhost:3001').replace(/\/+$/, '')

// What the website may offer on its log-in page.
r.get('/options', (_req, res) => res.json({ emailReset: mailEnabled() }))

// Step 1: send a link. The answer is the same whether or not the address has
// an account, so nobody can use this to find out who is registered.
r.post('/forgot', limiter, async (req, res) => {
  const email = str(req.body?.email)
  const fields = validateForgot({ email })
  if (Object.keys(fields).length) return res.status(400).json({ error: 'validation', fields })
  if (!mailEnabled()) return res.status(503).json({ error: 'mail_off' })
  const row = userByEmail(email)
  if (row) {
    const token = randomBytes(32).toString('base64url')
    db.prepare('DELETE FROM password_resets WHERE user_id = ? OR expires_at < ?').run(row.id, Date.now())
    db.prepare('INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(
      fingerprint(token),
      row.id,
      Date.now() + RESET_MINUTES * 60_000,
    )
    const language = ['en', 'tr', 'fr', 'de', 'es', 'ru'].includes(req.body?.language) ? req.body.language : 'en'
    try {
      await sendResetMail({ to: row.email, name: row.display_name, link: `${appUrl(req)}/#/reset?token=${token}`, language })
    } catch (error) {
      console.error('Could not send the reset e-mail:', error.message)
      return res.status(502).json({ error: 'mail_failed' })
    }
  }
  res.json({ ok: true })
})

// Step 2: the page the link opens sends the secret and a new password.
// Every device of the account is logged out, and this one is logged in.
r.post('/reset-link', limiter, async (req, res) => {
  const token = str(req.body?.token)
  const newPassword = str(req.body?.newPassword)
  const fields = validateNewPassword({ newPassword })
  if (Object.keys(fields).length) return res.status(400).json({ error: 'validation', fields })
  const row = token && db.prepare('SELECT * FROM password_resets WHERE token_hash = ?').get(fingerprint(token))
  if (!row || row.used_at || row.expires_at < Date.now()) return res.status(400).json({ error: 'invalid_link' })
  const user = userById(row.user_id)
  const problem = passwordProblem(newPassword, user.email) // e.g. the password contains the e-mail name
  if (problem) return res.status(400).json({ error: 'validation', fields: { newPassword: problem } })
  const hash = await hashPassword(newPassword)
  const used = transaction(() => {
    const res = db
      .prepare('UPDATE password_resets SET used_at = ? WHERE token_hash = ? AND used_at IS NULL AND expires_at >= ?')
      .run(Date.now(), row.token_hash, Date.now())
    if (res.changes !== 1) return false
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, user.id)
    destroyUserSessions(user.id)
    return true
  })
  if (!used) return res.status(400).json({ error: 'invalid_link' })
  startSession(res, req, user.id).json({ user: publicUser(userById(user.id)) })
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
  const newHash = await hashPassword(b.newPassword)
  transaction(() => {
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, row.id)
    db.prepare('DELETE FROM password_resets WHERE user_id = ?').run(row.id)
    destroyUserSessions(row.id, req.sessionToken)
  })
  res.json({ ok: true })
})

// A new recovery code (the old one stops working). Needs the password.
r.post('/recovery-code', requireUser, limiter, async (req, res) => {
  const password = str(req.body?.password)
  if (!password) return res.status(400).json({ error: 'validation', fields: { password: 'password.required' } })
  if (password.length > 128) return res.status(400).json({ error: 'validation', fields: { password: 'password.long' } })
  const row = userById(req.user.id)
  if (!(await verifyPassword(password, row.password_hash))) {
    return res.status(400).json({ error: 'validation', fields: { password: 'password.wrong' } })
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
