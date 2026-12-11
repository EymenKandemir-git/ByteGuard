// Checks gems in every progress save, so a learner can't simply edit them.
//
// Gems can only come from daily/weekly quests and unit chests (see
// app/src/shared/economy.js). So, compared with the last save:
//   - the rise in gems may be at most what quests can still pay today, plus a
//     chest for each unit that this save completes for the first time;
//   - new shop items must be paid for (their price is taken from the gems).
// A save that claims more is corrected (not refused), and the corrected values
// are sent back so the website can fix its copy.
//
// XP is checked in the same way by lib/xp.js. What neither can stop: someone
// who fakes the answers of a lesson still gets that lesson's rewards once (see
// "Known limits" in the README).
import { TRACKS } from '../../../app/src/shared/course.js'
import { COSMETIC_PRICES, DAILY_QUESTS, QUEST_REWARDS, WEEKLY_QUESTS } from '../../../app/src/shared/economy.js'
import { db } from '../db.js'

const UNITS = TRACKS.flatMap((track) => track.units)
// Most gems quests can pay in one day (all daily and weekly quests).
export const QUEST_GEMS_PER_DAY = [...DAILY_QUESTS, ...WEEKLY_QUESTS].reduce((sum, id) => sum + QUEST_REWARDS[id], 0)
const HISTORY_DAYS_COUNTED = 120

// The server's own date, like routes/arena.js (not UTC, so a day starts at local midnight).
const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const int = (v) => (Number.isFinite(v) ? Math.max(0, Math.trunc(v)) : 0)
const list = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [])

// The unit-chest reward an admin may have changed (Admin > Rules).
function chestGems() {
  try {
    const row = db.prepare("SELECT value FROM site_settings WHERE key = 'admin'").get()
    const value = row ? JSON.parse(row.value)?.rules?.unitChestGems : undefined
    return Number.isFinite(value) ? Math.max(0, Math.min(1000, value)) : 50
  } catch {
    return 50
  }
}

const completeUnits = (completed) => {
  const done = new Set(completed)
  return UNITS.filter((unit) => unit.steps.every((step) => done.has(`${unit.id}/${step.id}`))).map((unit) => unit.id)
}

// prev: the last saved state (null for the first save). next: the new state.
// Returns { state, corrected } where state is safe to store.
export function checkEconomy(userId, prev, next) {
  const owned = [...new Set(['teal', 'none', ...list(next.owned).filter((id) => id in COSMETIC_PRICES)])]
  const prevOwned = new Set(prev ? list(prev.owned) : ['teal', 'none'])
  const bought = owned.filter((id) => !prevOwned.has(id))
  const cost = bought.reduce((sum, id) => sum + COSMETIC_PRICES[id], 0)

  const chestsBefore = new Set(prev ? completeUnits(list(prev.completed)) : [])
  const newChests = completeUnits(list(next.completed)).filter((id) => !chestsBefore.has(id)).length
  const chestAllowance = newChests * chestGems()

  const day = today()
  const ledger = db.prepare('SELECT earned FROM gem_ledger WHERE user_id = ? AND day = ?').get(userId, day)
  let questAllowance = Math.max(0, QUEST_GEMS_PER_DAY - (ledger?.earned ?? 0))
  // First save of an account: the progress was made before signing up, so the
  // quests of every day in its history may have paid out.
  if (!prev) {
    const days = Math.min(HISTORY_DAYS_COUNTED, Object.keys(next.history && typeof next.history === 'object' ? next.history : {}).length)
    questAllowance = Math.max(questAllowance, days * QUEST_GEMS_PER_DAY)
  }

  const prevGems = prev ? int(prev.gems) : 0
  const claimed = int(next.gems)
  const income = claimed + cost - prevGems // gems earned since the last save (what was spent on the new items counts too)
  const maxIncome = questAllowance + chestAllowance

  let gems = claimed
  let keepOwned = owned
  if (income > maxIncome) {
    gems = prevGems + maxIncome - cost
    if (gems < 0) {
      // Not even enough to pay for the new items: they are not given.
      keepOwned = owned.filter((id) => prevOwned.has(id))
      gems = prevGems + maxIncome
    }
  }
  const questEarned = Math.max(0, Math.min(questAllowance, Math.max(0, income) - chestAllowance))
  if (questEarned > 0) {
    db.prepare(
      `INSERT INTO gem_ledger (user_id, day, earned) VALUES (?, ?, ?)
       ON CONFLICT(user_id, day) DO UPDATE SET earned = earned + excluded.earned`,
    ).run(userId, day, Math.min(questEarned, QUEST_GEMS_PER_DAY))
  }

  const ownedSet = new Set(keepOwned)
  const equipped = {
    color: ownedSet.has(next.equipped?.color) ? next.equipped.color : 'teal',
    accessory: ownedSet.has(next.equipped?.accessory) ? next.equipped.accessory : 'none',
  }
  const corrected =
    gems !== claimed || keepOwned.length !== list(next.owned).length || equipped.color !== next.equipped?.color || equipped.accessory !== next.equipped?.accessory
  return { state: { ...next, gems, owned: keepOwned, equipped }, corrected }
}
