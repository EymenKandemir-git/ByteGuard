// The logged-in learner's saved progress and Byte look.
import { Router } from 'express'
import { BYTE_ACCESSORIES, BYTE_COLORS } from '../../../app/src/shared/byte/render.js'
import { db, transaction } from '../db.js'
import { checkEconomy } from '../lib/economy.js'
import { MAX_COMPLETED, MAX_EXTRAS, checkXp, extraKey } from '../lib/xp.js'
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
  const sent = req.body?.state
  if (!sent || typeof sent !== 'object' || Array.isArray(sent)) return res.status(400).json({ error: 'validation' })
  const raw = Array.isArray(sent.completed) ? sent.completed : []
  const keys = [...new Set(raw.filter((k) => typeof k === 'string' && k.length < 100).slice(0, MAX_COMPLETED))]
  const extras = [...new Set((Array.isArray(sent.extras) ? sent.extras : []).filter((id) => typeof id === 'string' && id.length < 100).slice(0, MAX_EXTRAS))]
  const normalized = {
    ...sent,
    ...(sent.completed !== undefined ? { completed: keys } : {}),
    ...(sent.extras !== undefined ? { extras } : {}),
  }
  // baseVersion: the version of the account this copy was built on. If another
  // device saved in between, the save is refused (409) with the newer copy, so
  // the website can combine both instead of overwriting the other device's work.
  const base = req.body?.baseVersion
  let corrected = null
  let conflict = null
  let s = sent
  const version = transaction(() => {
    const prev = db.prepare('SELECT version, data FROM learn_progress WHERE user_id = ?').get(req.user.id)
    if (Number.isInteger(base) && base !== (prev?.version ?? 0)) {
      conflict = { state: prev ? JSON.parse(prev.data) : null, version: prev?.version ?? 0 }
      return null
    }
    // Gems and shop items (lib/economy.js) and XP (lib/xp.js) are checked
    // against the last save.
    const before = prev ? JSON.parse(prev.data) : null
    const checked = checkEconomy(req.user.id, before, normalized)
    const checkedXp = checkXp(req.user.id, before, checked.state)
    s = checkedXp.state
    if (checked.corrected) corrected = { gems: s.gems, owned: s.owned, equipped: s.equipped }
    if (checkedXp.corrected) corrected = { ...corrected, ...checkedXp.corrected }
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
    // completed_steps is the server's own list of what already gave first-time
    // XP (lib/xp.js). Starting over (Settings > Reset: 0 XP, nothing finished)
    // empties it, so the lessons can be earned again.
    if (num(s.xp) === 0 && keys.length === 0 && extras.length === 0) db.prepare('DELETE FROM completed_steps WHERE user_id = ?').run(req.user.id)
    const insert = db.prepare('INSERT OR IGNORE INTO completed_steps (user_id, step_key) VALUES (?, ?)')
    for (const key of keys) insert.run(req.user.id, key)
    for (const id of extras) insert.run(req.user.id, extraKey(id))
    // The checked shop items and look also go to the Byte tables.
    const unlock = db.prepare('INSERT OR IGNORE INTO byte_unlocks (user_id, item_id, kind) VALUES (?, ?, ?)')
    for (const id of s.owned) {
      const kind = kindOf(id)
      if (kind) unlock.run(req.user.id, id, kind)
    }
    db.prepare(
      `INSERT INTO byte_profile (user_id, color, accessory, updated_at) VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET color = excluded.color, accessory = excluded.accessory, updated_at = excluded.updated_at`,
    ).run(req.user.id, s.equipped.color, s.equipped.accessory, Date.now())
    return next
  })
  if (conflict) return res.status(409).json({ error: 'conflict', ...conflict })
  // When something had to be corrected, the website gets the right values back.
  res.json(corrected ? { version, corrected } : { version })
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

// Saves what Byte wears. Only items the account owns (bought in a checked
// progress save) can be worn; buying itself goes through PUT /me/state.
r.put('/byte', (req, res) => {
  const { equipped } = req.body ?? {}
  const have = new Set(readByte(req.user.id).owned)
  const valid =
    equipped &&
    kindOf(equipped.color) === 'color' &&
    kindOf(equipped.accessory) === 'accessory' &&
    have.has(equipped.color) &&
    have.has(equipped.accessory)
  if (!valid) return res.status(400).json({ error: 'validation' })
  db.prepare(
    `INSERT INTO byte_profile (user_id, color, accessory, updated_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET color = excluded.color, accessory = excluded.accessory, updated_at = excluded.updated_at`,
  ).run(req.user.id, equipped.color, equipped.accessory, Date.now())
  res.json(readByte(req.user.id))
})

export default r
