// Combines two copies of the progress when two devices changed it at the same
// time (the server answered "conflict", see sync/CloudSync.jsx).
//
//   base   - the copy both started from (the last one this browser got from or
//            sent to the server)
//   local  - this browser's copy (base + what was done here)
//   server - the account's newer copy (base + what was done on the other device)
//
// The rule: start from the server's copy and add what changed here. Lists
// (finished lessons, badges, items) are joined; counters (XP, gems, XP per
// day) get this browser's increase on top. Anything else that was changed
// here (daily goal, name, settings...) wins. The server checks XP and gems in
// the combined copy again, so nothing can be counted twice for free.

const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v)
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const num = (v) => (Number.isFinite(v) ? v : 0)
const arr = (v) => (Array.isArray(v) ? v : [])
const union = (...lists) => [...new Set(lists.flatMap(arr))]
// How much a number grew here (never negative: what was lost here is not taken away there).
const grew = (local, base) => Math.max(0, num(local) - num(base))

// Today's / this week's counters: { date or id, xp, labs, ..., claimed: [] }
function counters(base, local, server, idKey) {
  if (!isObject(local)) return server
  if (!isObject(server) || server[idKey] !== local[idKey]) return local[idKey] > (server?.[idKey] ?? '') ? local : server
  const from = isObject(base) && base[idKey] === local[idKey] ? base : {}
  const out = { ...server }
  for (const [key, value] of Object.entries(local)) {
    if (typeof value === 'number') out[key] = num(server[key]) + grew(value, from[key])
    else if (Array.isArray(value)) out[key] = union(server[key], value)
    else if (!same(value, from[key])) out[key] = value
  }
  return out
}

export function mergeProgress(base, local, server) {
  base = isObject(base) ? base : {}
  if (!isObject(server)) return local
  const out = { ...server }

  // 1. Anything changed here wins (settings, onboarding answers, ...).
  //    Groups of values (checkpoint tries per unit, refreshers...) are combined
  //    entry by entry, so the other device's entries stay.
  for (const key of Object.keys(local)) {
    if (same(local[key], base[key])) continue
    if (isObject(local[key]) && isObject(server[key]) && isObject(base[key])) {
      out[key] = { ...server[key] }
      for (const entry of Object.keys(local[key])) if (!same(local[key][entry], base[key][entry])) out[key][entry] = local[key][entry]
    } else out[key] = local[key]
  }

  // 2. Lists: keep what either side added; mistakes fixed on either device are removed.
  for (const key of ['completed', 'extras', 'challengeCompleted', 'eventBadges', 'owned']) out[key] = union(server[key], local[key])
  const fixedHere = arr(base.mistakes).filter((id) => !arr(local.mistakes).includes(id))
  const fixedThere = arr(base.mistakes).filter((id) => !arr(server.mistakes).includes(id))
  out.mistakes = union(server.mistakes, local.mistakes).filter((id) => !fixedHere.includes(id) && !fixedThere.includes(id))
  const notes = new Map([...arr(server.notifications), ...arr(local.notifications)].map((note) => [note.id, note]))
  out.notifications = [...notes.values()].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 40)

  // 3. Counters: the server's value plus what was earned here.
  out.xp = num(server.xp) + grew(local.xp, base.xp)
  out.gems = Math.max(0, num(server.gems) + num(local.gems) - num(base.gems))
  out.perfectCount = num(server.perfectCount) + grew(local.perfectCount, base.perfectCount)
  const history = { ...(isObject(server.history) ? server.history : {}) }
  for (const [day, value] of Object.entries(isObject(local.history) ? local.history : {})) history[day] = num(history[day]) + grew(value, base.history?.[day])
  out.history = history
  const skills = { ...(isObject(server.skills) ? server.skills : {}) }
  for (const [unit, value] of Object.entries(isObject(local.skills) ? local.skills : {})) {
    const before = base.skills?.[unit] ?? {}
    const there = skills[unit] ?? {}
    skills[unit] = { answered: num(there.answered) + grew(value.answered, before.answered), correct: num(there.correct) + grew(value.correct, before.correct) }
  }
  out.skills = skills
  // Review cards: the ones practised here replace the server's.
  const cards = { ...(isObject(server.cards) ? server.cards : {}) }
  for (const [id, card] of Object.entries(isObject(local.cards) ? local.cards : {})) if (!same(card, base.cards?.[id])) cards[id] = card
  out.cards = cards
  out.day = counters(base.day, local.day, server.day, 'date')
  out.week = counters(base.week, local.week, server.week, 'id')

  // 4. Streak: the side that was active more recently knows the streak.
  const localDay = String(local.lastActiveDay ?? '')
  const serverDay = String(server.lastActiveDay ?? '')
  const localNewer = localDay > serverDay
  out.streak = localDay === serverDay ? Math.max(num(local.streak), num(server.streak)) : localNewer ? local.streak : server.streak
  out.lastActiveDay = localNewer ? local.lastActiveDay : server.lastActiveDay
  out.bestStreak = Math.max(num(local.bestStreak), num(server.bestStreak))
  // Puzzles: keep the side that played more, while never losing a higher best score.
  if (num(local.puzzles?.played) < num(server.puzzles?.played)) out.puzzles = { ...server.puzzles }
  if (isObject(out.puzzles)) {
    out.puzzles = {
      ...out.puzzles,
      rushBest: Math.max(num(local.puzzles?.rushBest), num(server.puzzles?.rushBest)),
      bestRun: Math.max(num(local.puzzles?.bestRun), num(server.puzzles?.bestRun)),
    }
  }
  for (const key of ['bestPhish', 'bestExam']) out[key] = Math.max(num(local[key]), num(server[key]))
  return out
}
