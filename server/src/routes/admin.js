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

// Class statistics for admins (teachers): totals over every account on this
// server, so they can see which topics are hardest. Never names or single
// learners' answers.
const pad = (n) => String(n).padStart(2, '0')
const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

r.get('/stats', requireAdmin, (_req, res) => {
  const weekAgo = new Date()
  weekAgo.setDate(weekAgo.getDate() - 6)
  const since = dayKey(weekAgo)
  const accounts = db.prepare('SELECT COUNT(*) AS n FROM users').get().n
  const skills = {}
  const cards = {}
  let active = 0
  for (const row of db.prepare('SELECT data, last_active_day FROM learn_progress').all()) {
    let state
    try {
      state = JSON.parse(row.data) ?? {}
    } catch {
      continue
    }
    if (row.last_active_day && row.last_active_day >= since) active += 1
    for (const [unit, skill] of Object.entries(state.skills ?? {})) {
      const answered = Math.min(100_000, Math.max(0, Math.trunc(Number(skill?.answered) || 0)))
      if (!answered) continue
      const total = (skills[unit] ??= { answered: 0, correct: 0, learners: 0 })
      total.answered += answered
      total.correct += Math.min(answered, Math.max(0, Math.trunc(Number(skill?.correct) || 0)))
      total.learners += 1
    }
    for (const [id, card] of Object.entries(state.cards ?? {})) {
      const rawEase = Number(card?.ease)
      if (!Number.isFinite(rawEase)) continue
      const ease = Math.min(5, Math.max(1.3, rawEase))
      const total = (cards[id] ??= { easeSum: 0, learners: 0 })
      total.easeSum += ease
      total.learners += 1
    }
  }
  const hardest = Object.entries(cards)
    .map(([id, c]) => ({ id, ease: c.easeSum / c.learners, learners: c.learners }))
    .sort((a, b) => a.ease - b.ease || b.learners - a.learners)
    .slice(0, 10)
  res.set('Cache-Control', 'no-store').json({ accounts, active, skills, hardest })
})

export default r
