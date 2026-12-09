// The admin panel's settings (which pages are shown, text changes, rules,
// question pool, announcement). Stored on the server, so a change made by an
// admin reaches every learner. Anyone may read them (the website needs them to
// draw the pages); only an account with the admin role may change them.
import { Router } from 'express'
import { db } from '../db.js'

const r = Router()
const MAX_BYTES = 1_500_000

const requireAdmin = (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'unauthenticated' })
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'not_admin' })
  next()
}

r.get('/config', (_req, res) => {
  const row = db.prepare("SELECT value, updated_at FROM site_settings WHERE key = 'admin'").get()
  res.set('Cache-Control', 'no-cache').json({ config: row ? JSON.parse(row.value) : null, updatedAt: row?.updated_at ?? 0 })
})

r.put('/config', requireAdmin, (req, res) => {
  const config = req.body?.config
  if (!config || typeof config !== 'object' || Array.isArray(config)) return res.status(400).json({ error: 'validation' })
  const { pinHash: _pin, ...rest } = config // the old browser PIN is not used with accounts
  const value = JSON.stringify(rest)
  if (value.length > MAX_BYTES) return res.status(413).json({ error: 'too_large' })
  const now = Date.now()
  db.prepare(
    `INSERT INTO site_settings (key, value, updated_at) VALUES ('admin', ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
  ).run(value, now)
  res.json({ updatedAt: now })
})

export default r
