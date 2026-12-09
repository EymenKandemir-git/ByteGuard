// Sign up, log in, log out, and "who am I?".
import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { validateLogin, validateSignup } from '../../../app/src/shared/validate.js'
import { db, isConstraintError, transaction } from '../db.js'
import { hashPassword, verifyPassword } from '../lib/password.js'
import { COOKIE, cookieOptions, createSession, destroySession } from '../lib/session.js'
import { requireUser } from '../middleware/auth.js'

const r = Router()

// At most this many sign-up / log-in tries per 15 minutes from one address.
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
const clean = (b = {}) => ({ email: str(b?.email), password: str(b?.password), displayName: str(b?.displayName) })
const publicUser = (u) => ({ id: u.id, email: u.email, displayName: u.display_name })

r.post('/signup', limiter, async (req, res) => {
  const b = clean(req.body)
  const fields = validateSignup(b)
  if (Object.keys(fields).length) return res.status(400).json({ error: 'validation', fields })
  const email = b.email.trim().toLowerCase()
  const name = b.displayName.trim()
  const hash = await hashPassword(b.password)
  let user
  try {
    user = transaction(() => {
      const id = Number(db.prepare('INSERT INTO users (email, display_name, password_hash) VALUES (?, ?, ?)').run(email, name, hash).lastInsertRowid)
      db.prepare('INSERT INTO byte_profile (user_id, updated_at) VALUES (?, ?)').run(id, Date.now())
      const unlock = db.prepare('INSERT INTO byte_unlocks (user_id, item_id, kind) VALUES (?, ?, ?)')
      unlock.run(id, 'teal', 'color')
      unlock.run(id, 'none', 'accessory')
      return { id, email, display_name: name }
    })
  } catch (error) {
    if (isConstraintError(error)) return res.status(409).json({ error: 'email_taken', fields: { email: 'email.taken' } })
    throw error
  }
  res.cookie(COOKIE, createSession(user.id, req.headers['user-agent']), cookieOptions()).status(201).json({ user: publicUser(user) })
})

r.post('/login', limiter, async (req, res) => {
  const b = clean(req.body)
  const fields = validateLogin(b)
  if (Object.keys(fields).length) return res.status(400).json({ error: 'validation', fields })
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(b.email.trim().toLowerCase())
  const ok = await verifyPassword(b.password, row?.password_hash ?? DUMMY)
  if (!row || !ok) return res.status(401).json({ error: 'invalid_credentials' })
  res.cookie(COOKIE, createSession(row.id, req.headers['user-agent']), cookieOptions()).json({ user: publicUser(row) })
})

r.post('/logout', (req, res) => {
  if (req.sessionToken) destroySession(req.sessionToken)
  const { maxAge: _unused, ...options } = cookieOptions()
  res.clearCookie(COOKIE, options).status(204).end()
})

r.get('/me', requireUser, (req, res) => res.json({ user: req.user }))

export default r
