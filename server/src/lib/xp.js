// Checks XP in every progress save, so a learner can't simply type in more.
//
// XP can only come from finishing things (app/src/progress.jsx, applyFinish).
// So, compared with the last save, the rise in XP may be at most:
//   - first time: the XP of every lesson, lab, checkpoint, threat, extra lab
//     or CTF flag that this account finishes for the first time. "First time"
//     is decided by the server's own list (the completed_steps table), not by
//     the browser, so the same lesson can't pay first-time XP twice;
//   - again and again: replays and practice, at most REPEAT_XP_PER_DAY a day
//     (counted in the xp_ledger table).
// The XP history (XP per day, used by the streak calendar and the weekly
// league) may not rise by more than the XP itself, so it can't be faked either.
// A save that claims more is corrected (not refused), and the corrected values
// are sent back so the website can fix its copy. The rules and amounts are in
// app/src/shared/course.js, which the website uses too.
//
// What this can't stop: someone who fakes the answers of a lesson still gets
// that lesson's XP once. That is limited by the size of the course.
import { REPEAT_XP_PER_DAY, firstTimeXp } from '../../../app/src/shared/course.js'
import { db } from '../db.js'

const HISTORY_DAYS_COUNTED = 120
const DAY = /^\d{4}-\d{2}-\d{2}$/

// The server's own date, like routes/arena.js (not UTC, so a day starts at local midnight).
const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const int = (v) => (Number.isFinite(v) ? Math.max(0, Math.trunc(v)) : 0)
const list = (v) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string' && x.length < 100))] : [])
// The key used in completed_steps for an extra ("lab/cloud" -> "extra:lab/cloud").
export const extraKey = (id) => `extra:${id}`

function cleanHistory(history) {
  if (!history || typeof history !== 'object' || Array.isArray(history)) return {}
  const days = Object.keys(history).filter((day) => DAY.test(day)).sort().slice(-HISTORY_DAYS_COUNTED)
  return Object.fromEntries(days.map((day) => [day, int(history[day])]))
}

// prev: the last saved state (null for the first save). next: the new state.
// Returns { state, corrected } where state is safe to store.
export function checkXp(userId, prev, next) {
  const counted = new Set(
    db
      .prepare('SELECT step_key FROM completed_steps WHERE user_id = ?')
      .all(userId)
      .map((row) => row.step_key),
  )
  const prevSteps = new Set(prev ? list(prev.completed) : [])
  const prevExtras = new Set(prev ? list(prev.extras) : [])

  // First-time XP the new finishes may give.
  let firstTime = 0
  for (const key of list(next.completed)) if (!counted.has(key) && !prevSteps.has(key)) firstTime += firstTimeXp('step', key)
  for (const id of list(next.extras)) if (!counted.has(extraKey(id)) && !prevExtras.has(id)) firstTime += firstTimeXp('extra', id)

  // Replays and practice: what is left of today's allowance.
  const day = today()
  const ledger = db.prepare('SELECT earned FROM xp_ledger WHERE user_id = ? AND day = ?').get(userId, day)
  let repeat = Math.max(0, REPEAT_XP_PER_DAY - (ledger?.earned ?? 0))
  const history = cleanHistory(next.history)
  // First save of an account (progress made before signing up), or the first
  // save after starting over (for example importing a backup file): every day
  // in its history may have had replays and practice.
  const empty = !prev || (int(prev.xp) === 0 && list(prev.completed).length === 0 && list(prev.extras).length === 0)
  if (empty) repeat = Math.max(repeat, Object.keys(history).length * REPEAT_XP_PER_DAY)

  const prevXp = prev ? int(prev.xp) : 0
  const claimed = int(next.xp)
  const maxGain = firstTime + repeat
  const gain = Math.max(0, claimed - prevXp)
  const allowed = Math.min(gain, maxGain)
  const xp = claimed - prevXp > maxGain ? prevXp + maxGain : claimed
  const excess = claimed - xp

  const repeatUsed = Math.min(repeat, Math.max(0, allowed - firstTime))
  if (repeatUsed > 0) {
    db.prepare(
      `INSERT INTO xp_ledger (user_id, day, earned) VALUES (?, ?, ?)
       ON CONFLICT(user_id, day) DO UPDATE SET earned = earned + excluded.earned`,
    ).run(userId, day, Math.min(repeatUsed, REPEAT_XP_PER_DAY))
  }

  // The history may rise by at most the XP that was allowed. Extra rises are
  // taken away, starting with the newest day.
  const prevHistory = prev ? cleanHistory(prev.history) : {}
  let over = Object.keys(history).reduce((sum, d) => sum + Math.max(0, history[d] - (prevHistory[d] ?? 0)), 0) - allowed
  const fixedHistory = { ...history }
  for (const d of Object.keys(fixedHistory).sort().reverse()) {
    if (over <= 0) break
    const rise = Math.max(0, fixedHistory[d] - (prevHistory[d] ?? 0))
    const cut = Math.min(rise, over)
    fixedHistory[d] -= cut
    over -= cut
  }
  const historyChanged = Object.keys(history).some((d) => fixedHistory[d] !== history[d])

  if (!excess && !historyChanged) return { state: next, corrected: null }
  // Today's and this week's counters (daily goal, quests) lose the extra too.
  const lower = (counter) => (counter && typeof counter === 'object' ? { ...counter, xp: Math.max(0, int(counter.xp) - excess) } : counter)
  const fixed = { xp, history: fixedHistory, day: lower(next.day), week: lower(next.week) }
  return { state: { ...next, ...fixed }, corrected: fixed }
}
