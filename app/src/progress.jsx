// The learner's progress: XP, streak, shields, gems, finished lessons, mistakes.
//
// How it works:
// 1. Everything is kept in one object ("state") and saved in the browser
//    (localStorage), so it is still there after closing the page.
// 2. Every page reads it with useProgress(). When something changes, every
//    page that shows it updates by itself.
// 3. A new day resets the daily counters, refills shields and checks the streak.
//
// There is no server: progress lives only on this device and browser.

import { createContext, useContext, useEffect, useState } from 'react'
import { STEP_XP } from './data/units.js'

export const DAILY_GOAL_XP = 50
export const MAX_SHIELDS = 5
export const REPLAY_XP = 20 // XP for doing a finished lesson again
export const PRACTICE_XP = 10 // XP for a practice session
export const PRICES = { refill: 20, freeze: 50 } // gem prices in the shop
export const MAX_FREEZES = 2

// The rank ladder from the curriculum: a rank unlocks at this many XP.
export const RANKS = [
  { id: 'recruit', minXp: 0 },
  { id: 'scout', minXp: 500 },
  { id: 'analyst', minXp: 2000 },
  { id: 'hunter', minXp: 5000 },
  { id: 'defender', minXp: 10000 },
  { id: 'sentinel', minXp: 25000 },
]

const STORAGE_KEY = 'progress-v1'

// ---------- Dates ----------
// Days are written as "2026-11-29" in the learner's own time zone.
function dayKey(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}
function addDays(key, n) {
  const date = new Date(`${key}T12:00:00`)
  date.setDate(date.getDate() + n)
  return dayKey(date)
}
function daysBetween(fromKey, toKey) {
  return Math.round((new Date(`${toKey}T12:00:00`) - new Date(`${fromKey}T12:00:00`)) / 86400000)
}
// A week is named after its Monday.
function weekKey(date = new Date()) {
  const daysSinceMonday = (date.getDay() + 6) % 7
  return addDays(dayKey(date), -daysSinceMonday)
}

// ---------- The saved data ----------
const EMPTY = {
  xp: 0,
  gems: 0,
  shields: MAX_SHIELDS,
  streak: 0,
  lastActiveDay: null, // the last day a lesson was finished
  freezes: 0, // streak freezes bought in the shop
  completed: [], // finished steps, written as "unitId/stepId"
  perfectCount: 0, // lessons finished without a mistake
  mistakes: [], // questions answered wrong, waiting in the Practice Hub
  day: { date: null, xp: 0, labs: 0, perfect: 0, claimed: [] }, // today's counters
  week: { id: null, xp: 0 }, // this week's XP (for the league)
  unlockAll: false, // demo mode: every lesson can be opened (for testing and presentations)
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return saved ? { ...EMPTY, ...saved } : EMPTY
  } catch {
    return EMPTY // broken data: start again rather than crash
  }
}

// Brings saved data up to today: new day = reset counters, refill shields,
// and check whether the streak survived.
function refresh(state) {
  const today = dayKey()
  let next = state

  if (state.day.date !== today) {
    next = { ...next, shields: MAX_SHIELDS, day: { date: today, xp: 0, labs: 0, perfect: 0, claimed: [] } }

    const yesterday = addDays(today, -1)
    if (next.lastActiveDay && next.lastActiveDay < yesterday) {
      const missedDays = daysBetween(next.lastActiveDay, today) - 1
      if (missedDays <= next.freezes) {
        // Streak freezes cover the missed days, so the streak is kept.
        next = { ...next, freezes: next.freezes - missedDays, lastActiveDay: yesterday }
      } else {
        next = { ...next, streak: 0 }
      }
    }
  }

  if (state.week.id !== weekKey()) next = { ...next, week: { id: weekKey(), xp: 0 } }
  return next
}

// The daily quests. "done" is how far the learner is; "goal" is the target.
export function getDailyQuests(progress) {
  return [
    { id: 'earnXp', done: progress.day.xp, goal: DAILY_GOAL_XP, reward: 10 },
    { id: 'finishLab', done: progress.day.labs, goal: 1, reward: 20 },
    { id: 'perfectLesson', done: progress.day.perfect, goal: 1, reward: 30 },
  ]
}

// Returns the current rank and the next one (or null at the top).
export function getRank(xp) {
  let index = 0
  RANKS.forEach((rank, i) => {
    if (xp >= rank.minXp) index = i
  })
  return { current: RANKS[index], next: RANKS[index + 1] ?? null }
}

// What happens when a lesson, lab, checkpoint or practice session is finished.
// Returns the new state and a summary for the "Lesson complete" screen.
function applyFinish(state, { key, type, perfect, practice }) {
  let s = refresh(state)
  const today = s.day.date
  const firstTime = Boolean(key) && !s.completed.includes(key)
  const xpGained = practice ? PRACTICE_XP : firstTime ? STEP_XP[type] : REPLAY_XP
  const countsAsPerfect = perfect && !practice

  // Streak: +1 if the last active day was yesterday, start at 1 after a gap.
  let streak = s.streak
  if (s.lastActiveDay !== today) streak = s.lastActiveDay === addDays(today, -1) ? s.streak + 1 : 1

  s = {
    ...s,
    xp: s.xp + xpGained,
    streak,
    lastActiveDay: today,
    completed: firstTime ? [...s.completed, key] : s.completed,
    perfectCount: s.perfectCount + (countsAsPerfect ? 1 : 0),
    shields: practice ? Math.min(MAX_SHIELDS, s.shields + 1) : s.shields,
    day: {
      ...s.day,
      xp: s.day.xp + xpGained,
      labs: s.day.labs + (type === 'lab' ? 1 : 0),
      perfect: s.day.perfect + (countsAsPerfect ? 1 : 0),
    },
    week: { ...s.week, xp: s.week.xp + xpGained },
  }

  // Give gems for any daily quest that has just been reached.
  const newQuests = getDailyQuests(s).filter((quest) => quest.done >= quest.goal && !s.day.claimed.includes(quest.id))
  const reward = newQuests.reduce((total, quest) => total + quest.reward, 0)
  s = { ...s, gems: s.gems + reward, day: { ...s.day, claimed: [...s.day.claimed, ...newQuests.map((q) => q.id)] } }

  return { state: s, summary: { xpGained, streak, quests: newQuests, shieldEarned: practice, firstTime } }
}

// ---------- Sharing it with every page ----------
const ProgressContext = createContext(null)

export function ProgressProvider({ children }) {
  const [state, setState] = useState(() => refresh(load()))

  // Save after every change.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  // If the page stays open past midnight, catch up when the learner comes back.
  useEffect(() => {
    const onVisible = () => document.visibilityState === 'visible' && setState(refresh)
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])

  const actions = {
    loseShield: () => setState((s) => ({ ...s, shields: Math.max(0, s.shields - 1) })),
    addMistake: (id) => setState((s) => (s.mistakes.includes(id) ? s : { ...s, mistakes: [...s.mistakes, id] })),
    removeMistake: (id) => setState((s) => ({ ...s, mistakes: s.mistakes.filter((m) => m !== id) })),
    finishStep: (options) => {
      const result = applyFinish(state, options)
      setState(result.state)
      return result.summary
    },
    // Shop. Returns true if the purchase worked.
    buy: (item) => {
      const price = PRICES[item]
      if (state.gems < price) return false
      if (item === 'refill' && state.shields >= MAX_SHIELDS) return false
      if (item === 'freeze' && state.freezes >= MAX_FREEZES) return false
      setState((s) => ({
        ...s,
        gems: s.gems - price,
        shields: item === 'refill' ? MAX_SHIELDS : s.shields,
        freezes: item === 'freeze' ? s.freezes + 1 : s.freezes,
      }))
      return true
    },
    setUnlockAll: (on) => setState((s) => ({ ...s, unlockAll: on })),
    resetProgress: () => setState(refresh(EMPTY)),
  }

  const value = { ...state, dueReviews: state.mistakes.length, ...actions }
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

// Any component can call useProgress() to read progress and change it.
export function useProgress() {
  return useContext(ProgressContext)
}
