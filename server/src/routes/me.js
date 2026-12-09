// The logged-in learner's saved progress and Byte look.
import { Router } from 'express'
import { BYTE_ACCESSORIES, BYTE_COLORS } from '../../../app/src/shared/byte/render.js'
import { db, transaction } from '../db.js'
import { requireUser } from '../middleware/auth.js'

const r = Router()
r.use(requireUser)

const COLORS = Object.keys(BYTE_COLORS)
const kindOf = (id) => (COLORS.includes(id) ? 'color' : BYTE_ACCESSORIES.includes(id) ? 'accessory' : null)
const num = (v) => (Number.isFinite(v) ? Math.max(0, Math.trunc(v)) : 0)

r.get('/me/state', (req, res) => {
  const row = db.prepare('SELECT data, version FROM learn_progress WHERE user_id = ?').get(req.user.id)
  res.json({ state: row ? JSON.parse(row.data) : null, version: row?.version ?? 0 })
})

// The names below (xp, gems, streak, bestStreak, lastActiveDay, completed) are
// the ones in EMPTY in app/src/progress.jsx. The JSON copy is the real one;
// these columns are only a summary.
r.put('/me/state', (req, res) => {
  const s = req.body?.state
  if (!s || typeof s !== 'object' || Array.isArray(s)) return res.status(400).json({ error: 'validation' })
  const raw = Array.isArray(s.completed) ? s.completed : []
  const keys = raw.filter((k) => typeof k === 'string' && k.length < 100).slice(0, 5000)
  const version = transaction(() => {
    const prev = db.prepare('SELECT version FROM learn_progress WHERE user_id = ?').get(req.user.id)
    const next = (prev?.version ?? 0) + 1
    db.prepare(
      `INSERT INTO learn_progress (user_id, xp, gems, streak, best_streak, last_active_day, data, version, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET xp = excluded.xp, gems = excluded.gems, streak = excluded.streak,
         best_streak = excluded.best_streak, last_active_day = excluded.last_active_day,
         data = excluded.data, version = excluded.version, updated_at = excluded.updated_at`,
    ).run(
      req.user.id,
      num(s.xp),
      num(s.gems),
      num(s.streak),
      num(s.bestStreak),
      typeof s.lastActiveDay === 'string' ? s.lastActiveDay.slice(0, 10) : null,
      JSON.stringify(s),
      next,
      Date.now(),
    )
    const insert = db.prepare('INSERT OR IGNORE INTO completed_steps (user_id, step_key) VALUES (?, ?)')
    for (const key of keys) insert.run(req.user.id, key)
    return next
  })
  res.json({ version })
})

function readByte(userId) {
  const p = db.prepare('SELECT color, accessory FROM byte_profile WHERE user_id = ?').get(userId)
  const owned = db
    .prepare('SELECT item_id FROM byte_unlocks WHERE user_id = ? ORDER BY rowid')
    .all(userId)
    .map((x) => x.item_id)
  return { equipped: { color: p?.color ?? 'teal', accessory: p?.accessory ?? 'none' }, owned }
}

r.get('/byte', (req, res) => res.json(readByte(req.user.id)))

// Saves what Byte wears. Only names on the fixed list are accepted, and Byte
// can only wear things that are owned.
r.put('/byte', (req, res) => {
  const { equipped, owned } = req.body ?? {}
  const have = new Set((Array.isArray(owned) ? owned : []).filter((id) => typeof id === 'string' && kindOf(id)))
  have.add('teal')
  have.add('none')
  const valid =
    equipped &&
    kindOf(equipped.color) === 'color' &&
    kindOf(equipped.accessory) === 'accessory' &&
    have.has(equipped.color) &&
    have.has(equipped.accessory)
  if (!valid) return res.status(400).json({ error: 'validation' })
  transaction(() => {
    db.prepare(
      `INSERT INTO byte_profile (user_id, color, accessory, updated_at) VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET color = excluded.color, accessory = excluded.accessory, updated_at = excluded.updated_at`,
    ).run(req.user.id, equipped.color, equipped.accessory, Date.now())
    const insert = db.prepare('INSERT OR IGNORE INTO byte_unlocks (user_id, item_id, kind) VALUES (?, ?, ?)')
    for (const id of have) insert.run(req.user.id, id, kindOf(id))
  })
  res.json(readByte(req.user.id))
})

export default r
