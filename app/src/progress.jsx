// The learner's progress: XP, streak, shields, gems, finished lessons, mistakes,
// review cards, skill stats, badges and shop items.
//
// How it works:
// 1. Everything is kept in one object ("state") and saved in the browser
//    (localStorage), so it is still there after closing the page.
// 2. Every page reads it with useProgress(). When something changes, every
//    page that shows it updates by itself.
// 3. A new day resets the daily counters, refills shields and checks the streak.
//
// Progress lives in this browser. When the ByteGuard server runs and the
// learner is logged in, sync/CloudSync.jsx also saves it to their account.

import { createContext, useContext, useEffect, useState } from 'react'
import { rule } from './admin/store.js'
import { BADGES } from './data/badges.js'
import { EVENTS, eventXp } from './data/events.js'
import { STEP_XP, TRACKS, findStep, isUnitComplete, stepKey } from './data/units.js'
import { CHALLENGE_BONUS_XP, PERFECT_BONUS_XP, PRACTICE_XP, REPLAY_XP } from './shared/course.js'
import { QUEST_REWARDS } from './shared/economy.js'

export const DAILY_GOALS = [20, 50, 100, 150] // XP per day: casual, regular, serious, intense
// Rules an admin can change (Admin > Rules; the page reloads to apply them).
export const MAX_SHIELDS = rule('maxShields')
// XP amounts live in shared/course.js, because the server checks them too.
export { PERFECT_BONUS_XP, PRACTICE_XP, REPLAY_XP }
export const PRICES = { refill: 20, freeze: 50, repair: 100 } // gem prices in the shop
const REPAIR_DAYS = 2 // a lost streak can be repaired for this many days
export const MAX_FREEZES = 2
export const UNIT_CHEST_GEMS = rule('unitChestGems') // bonus chest for finishing every step of a unit
export const CHECKPOINT_PASS = rule('checkpointPass') // % of first answers right needed to pass a checkpoint (curriculum)
const HISTORY_DAYS = 120 // how many days of XP history to keep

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
export function dayKey(date = new Date()) {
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
  // Onboarding answers
  onboarded: false,
  goal: null, // 'protect' | 'career' | 'school' | 'it'
  experience: null, // 'new' | 'some' | 'experienced'
  dailyGoal: 50,
  pledged: false, // agreed to the rules of engagement
  name: '', // only used on certificates

  xp: 0,
  gems: 0,
  shields: MAX_SHIELDS,
  streak: 0,
  bestStreak: 0,
  lastActiveDay: null, // the last day a lesson was finished
  freezes: 0, // streak freezes bought in the shop
  completed: [], // finished steps, written as "unitId/stepId"
  perfectCount: 0, // lessons finished without a mistake
  mistakes: [], // questions answered wrong, waiting in the Practice Hub
  // Spaced repetition: one "card" per question seen, { reps, interval, ease, due }
  cards: {},
  // Answers per unit, for the skill chart: { unitId: { answered, correct } }
  skills: {},
  nightOwl: false, // finished a lesson between midnight and 4 a.m.
  history: {}, // XP earned per day: { '2026-11-29': 120 } (streak calendar, XP chart)
  bestPhish: 0, // best score in the Phish or Legit? game
  crisisDay: null, // the last day the daily crisis was played (one try per day)
  leagueName: false, // show my name to other learners in the weekly league (off = "Learner")
  crisisScore: 0, // that day's containment score (0-100)
  crisisChoices: [], // the options chosen that day
  bestExam: 0, // best score (%) in the timed practice exam
  placementDone: false, // took the placement test
  // Puzzles (question pool, like chess puzzles): a rating per topic and overall
  puzzles: { ratings: {}, played: 0, solved: 0, run: 0, bestRun: 0, recent: [], rushBest: 0, log: [] },
  // Things outside the learning path: extra labs ("lab/packets") and CTF flags ("ctf/base64")
  extras: [],
  challengeCompleted: [], // labs completed in Challenge Mode (+100 XP)
  certDates: {}, // track completion dates: { track0: '2026-12-12' }
  day: { date: null, xp: 0, labs: 0, perfect: 0, claimed: [] }, // today's counters
  week: { id: null, xp: 0, lessons: 0, labs: 0, puzzles: 0, claimed: [] }, // this week's counters (league, weekly quests)
  lostStreak: null, // { value, day } when a streak was just lost (it can be repaired in the shop)
  eventBadges: [], // ids of the monthly events won
  checkpointFails: {}, // failed checkpoint attempts per unit (2 fails = remediation lesson)
  refreshers: {}, // last yearly refresher passed per track: { track1: '2027-01-10' }
  notifications: [], // the notification centre: [{ id, kind, values, date, read }], newest first
  // Shop cosmetics for Byte
  owned: ['teal', 'none'],
  equipped: { color: 'teal', accessory: 'none' },
  unlockAll: false, // demo mode: every lesson can be opened (for testing and presentations)
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    // Older saves didn't have the onboarding questions: treat them as onboarded only if they have progress.
    // Shields are capped in case an admin lowered the daily maximum.
    return saved
      ? {
          ...EMPTY,
          ...saved,
          completed: Array.isArray(saved.completed) ? saved.completed.filter((k) => typeof k === 'string') : [],
          extras: Array.isArray(saved.extras) ? saved.extras.filter((k) => typeof k === 'string') : [],
          shields: Math.min(saved.shields ?? MAX_SHIELDS, MAX_SHIELDS),
        }
      : EMPTY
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
        // Remember the lost streak for a couple of days, so it can be repaired.
        next = { ...next, lostStreak: next.streak > 0 ? { value: next.streak, day: today } : next.lostStreak, streak: 0 }
      }
    }
  }

  if (state.week.id !== weekKey()) next = { ...next, week: { ...EMPTY.week, id: weekKey() } }
  if (next.lostStreak && daysBetween(next.lostStreak.day, today) > REPAIR_DAYS) next = { ...next, lostStreak: null }
  return next
}

// Adds notifications (newest first, at most 40 kept).
function pushNotes(list = [], notes) {
  const now = new Date().toISOString()
  const added = notes.map((note, i) => ({ ...note, id: `${now}-${i}`, date: now, read: false }))
  return [...added, ...list].slice(0, 40)
}

// True when a lost streak can still be bought back in the shop.
export function canRepairStreak(progress) {
  return Boolean(progress.lostStreak) && daysBetween(progress.lostStreak.day, dayKey()) <= REPAIR_DAYS
}

// Weekly quests (blueprint #38): bigger goals that reset every Monday.
export function getWeeklyQuests(progress) {
  const week = { ...EMPTY.week, ...progress.week }
  return [
    { id: 'weekXp', done: week.xp, goal: 500, reward: QUEST_REWARDS.weekXp },
    { id: 'weekLessons', done: week.lessons, goal: 7, reward: QUEST_REWARDS.weekLessons },
    { id: 'weekLabs', done: week.labs, goal: 2, reward: QUEST_REWARDS.weekLabs },
    { id: 'weekPuzzles', done: week.puzzles, goal: 15, reward: QUEST_REWARDS.weekPuzzles },
  ]
}

// The daily quests. "done" is how far the learner is; "goal" is the target.
export function getDailyQuests(progress) {
  return [
    { id: 'earnXp', done: progress.day.xp, goal: progress.dailyGoal, reward: QUEST_REWARDS.earnXp },
    { id: 'finishLab', done: progress.day.labs, goal: 1, reward: QUEST_REWARDS.finishLab },
    { id: 'perfectLesson', done: progress.day.perfect, goal: 1, reward: QUEST_REWARDS.perfectLesson },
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

// ---------- Spaced repetition (SM-2, as in the blueprint) ----------
// quality: 0-5. We use 4 for a right first answer, 3 if a hint was used, 1 for a wrong one.
function reviewCard(card = { reps: 0, interval: 0, ease: 2.5 }, quality, today) {
  let { reps, interval, ease } = card
  if (quality < 3) {
    reps = 0
    interval = 1
  } else {
    reps += 1
    interval = reps === 1 ? 1 : reps === 2 ? 6 : Math.round(interval * ease)
  }
  ease = Math.max(1.3, ease + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
  return { reps, interval, ease, due: addDays(today, interval) }
}

// Question ids whose review card is due today (or earlier).
export function dueCardIds(progress) {
  const today = dayKey()
  return Object.entries(progress.cards)
    .filter(([, card]) => card.due <= today)
    .map(([id]) => id)
}

// All steps of a unit and of every earlier unit in its track (for "test out").
function stepsUpTo(unitId) {
  for (const track of TRACKS) {
    const index = track.units.findIndex((unit) => unit.id === unitId)
    if (index === -1) continue
    return track.units.slice(0, index + 1).flatMap((unit) => unit.steps.map((step) => stepKey(unit.id, step.id)))
  }
  return []
}

// What happens when a lesson, lab, checkpoint or practice session is finished.
// answers: [{ id, correct }] — the first answer to each question.
// Returns the new state and a summary for the "Lesson complete" screen.
// extra: an id outside the path (extra lab or CTF flag), remembered in "extras".
// examScore: the % of a practice exam (the best one is kept).
// session: this was "Today's session" (ticks it off in Today's plan).
// xp: XP for the first time, instead of the usual amount for the type (CTF points).
function applyFinish(state, { key, type, perfect, practice, answers = [], testOut, extra, examScore, session, xp, challenge }) {
  let s = refresh(state)
  const today = s.day.date
  const validKey = typeof key === 'string' && key.length > 0 ? key : null
  const challengeKey = extra ?? validKey
  const challengesDone = Array.isArray(s.challengeCompleted) ? s.challengeCompleted : []
  const firstTime = extra ? !s.extras.includes(extra) : Boolean(validKey) && !s.completed.includes(validKey)
  const firstChallenge = Boolean(challenge && challengeKey && !challengesDone.includes(challengeKey))
  const baseXp = practice
    ? PRACTICE_XP
    : firstTime
      ? (xp ?? STEP_XP[type])
      : firstChallenge
        ? REPLAY_XP + CHALLENGE_BONUS_XP
        : REPLAY_XP
  const usedHints = answers.some((answer) => answer.hinted)
  const bonusXp = perfect && !practice && !usedHints && (answers.length > 0 || type === 'lab') ? PERFECT_BONUS_XP : 0
  const xpGained = baseXp + bonusXp
  const countsAsPerfect = perfect && !practice
  const shieldsBefore = s.shields

  // Streak: +1 if the last active day was yesterday, start at 1 after a gap.
  let streak = s.streak
  const streakExtended = s.lastActiveDay !== today
  if (streakExtended) streak = s.lastActiveDay === addDays(today, -1) ? s.streak + 1 : 1

  // Review cards and skill stats from the answers.
  const cards = { ...s.cards }
  const skills = { ...s.skills }
  for (const { id, correct, hinted } of answers) {
    if (id.startsWith('gen/')) continue // generated questions never come back the same
    cards[id] = reviewCard(cards[id], correct ? (hinted ? 3 : 4) : 1, today)
    const unitId = id.split('/')[0]
    const skill = skills[unitId] ?? { answered: 0, correct: 0 }
    skills[unitId] = { answered: skill.answered + 1, correct: skill.correct + (correct ? 1 : 0) }
  }

  let completed = firstTime && validKey ? [...s.completed, validKey] : s.completed
  if (testOut) completed = [...new Set([...completed, ...stepsUpTo(testOut)])]

  // XP history, keeping only the last HISTORY_DAYS days.
  const history = { ...s.history, [today]: (s.history[today] ?? 0) + xpGained }
  for (const day of Object.keys(history)) if (daysBetween(day, today) > HISTORY_DAYS) delete history[day]

  const hour = new Date().getHours()
  s = {
    ...s,
    xp: s.xp + xpGained,
    streak,
    bestStreak: Math.max(s.bestStreak, streak),
    lastActiveDay: today,
    completed,
    extras: extra && firstTime ? [...s.extras, extra] : s.extras,
    challengeCompleted: firstChallenge ? [...challengesDone, challengeKey] : challengesDone,
    bestExam: examScore === undefined ? s.bestExam : Math.max(s.bestExam, examScore),
    history,
    cards,
    skills,
    nightOwl: s.nightOwl || hour < 4,
    perfectCount: s.perfectCount + (countsAsPerfect ? 1 : 0),
    shields: practice ? Math.min(MAX_SHIELDS, s.shields + 1) : s.shields,
    day: {
      ...s.day,
      xp: s.day.xp + xpGained,
      labs: s.day.labs + (type === 'lab' ? 1 : 0),
      perfect: s.day.perfect + (countsAsPerfect ? 1 : 0),
      session: Boolean(s.day.session || session),
    },
    week: {
      ...EMPTY.week,
      ...s.week,
      xp: s.week.xp + xpGained,
      lessons: (s.week.lessons ?? 0) + (['lesson', 'checkpoint', 'threat'].includes(type) && !practice ? 1 : 0),
      labs: (s.week.labs ?? 0) + (type === 'lab' ? 1 : 0),
    },
  }

  // Monthly event: enough XP inside the event's dates wins its badge.
  const wonEvents = EVENTS.filter((event) => today >= event.start && today <= event.end && !s.eventBadges.includes(event.id) && eventXp(event, history) >= event.goal)
  if (wonEvents.length) s = { ...s, eventBadges: [...s.eventBadges, ...wonEvents.map((event) => event.id)] }

  // Give gems for any daily quest that has just been reached.
  const newQuests = getDailyQuests(s).filter((quest) => quest.done >= quest.goal && !s.day.claimed.includes(quest.id))
  const reward = newQuests.reduce((total, quest) => total + quest.reward, 0)
  s = { ...s, gems: s.gems + reward, day: { ...s.day, claimed: [...s.day.claimed, ...newQuests.map((q) => q.id)] } }
  const newWeekly = getWeeklyQuests(s).filter((quest) => quest.done >= quest.goal && !s.week.claimed.includes(quest.id))
  s = { ...s, gems: s.gems + newWeekly.reduce((total, quest) => total + quest.reward, 0), week: { ...s.week, claimed: [...s.week.claimed, ...newWeekly.map((q) => q.id)] } }

  // Bonus chest: this finish completed every step of its unit for the first time.
  const found = key ? findStep(...key.split('/')) : null
  const unitChest = Boolean(found?.unit) && !isUnitComplete(found.unit, state.completed) && isUnitComplete(found.unit, s.completed)
  if (unitChest) s = { ...s, gems: s.gems + UNIT_CHEST_GEMS }

  // Badges that were not earned before but are now.
  const newBadges = BADGES.filter((badge) => !badge.earned(state) && badge.earned(s)).map((badge) => badge.id)

  // Notification centre (blueprint #90): what just happened, kept for later.
  const notes = [
    ...newBadges.map((badge) => ({ kind: 'badge', values: { badge } })),
    ...[...newQuests, ...newWeekly].map((quest) => ({ kind: 'quest', values: { quest: quest.id, goal: quest.goal, reward: quest.reward } })),
    ...(unitChest ? [{ kind: 'chest', values: { unit: found.unit.id, gems: UNIT_CHEST_GEMS } }] : []),
    ...wonEvents.map((event) => ({ kind: 'event', values: { event: event.id } })),
    ...(streakExtended && [3, 7, 14, 30, 50, 100].includes(streak) ? [{ kind: 'streak', values: { n: streak } }] : []),
  ]
  if (notes.length) s = { ...s, notifications: pushNotes(s.notifications, notes) }

  return {
    state: s,
    summary: {
      xpGained,
      bonusXp,
      streak,
      streakExtended,
      quests: [...newQuests, ...newWeekly],
      shieldEarned: practice && s.shields > shieldsBefore,
      firstTime,
      newBadges,
      unitChest: unitChest ? { unitId: found.unit.id, gems: UNIT_CHEST_GEMS } : null,
      dayXp: s.day.xp,
      dailyGoal: s.dailyGoal,
    },
  }
}

// ---------- Sharing it with every page ----------
const ProgressContext = createContext(null)

export function ProgressProvider({ children }) {
  const [state, setState] = useState(() => refresh(load()))

  // Save after every change.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Storage quota or private browsing restriction.
    }
    // Tells the cloud sync (sync/CloudSync.jsx) that there is something new to send.
    window.dispatchEvent(new Event('progress-saved'))
  }, [state])

  // If the page stays open past midnight, catch up when the learner comes back.
  useEffect(() => {
    const onVisible = () => document.visibilityState === 'visible' && setState(refresh)
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])

  const actions = {
    update: (changes) => setState((s) => ({ ...s, ...changes })), // onboarding answers, name, daily goal
    // Replaces everything with a saved copy (the learner's account, after logging in).
    restore: (saved) =>
      setState(() => {
        const clean = saved && typeof saved === 'object' ? saved : {}
        return refresh({
          ...EMPTY,
          ...clean,
          completed: Array.isArray(clean.completed) ? clean.completed.filter((k) => typeof k === 'string') : [],
          extras: Array.isArray(clean.extras) ? clean.extras.filter((k) => typeof k === 'string') : [],
          shields: Math.min(clean.shields ?? MAX_SHIELDS, MAX_SHIELDS),
        })
      }),
    loseShield: () => setState((s) => ({ ...s, shields: Math.max(0, s.shields - 1) })),
    addMistake: (id) => setState((s) => (s.mistakes.includes(id) || id.startsWith('gen/') ? s : { ...s, mistakes: [...s.mistakes, id] })),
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
      if (item === 'repair') {
        if (!canRepairStreak(state)) return false
        // The lost days count as covered: the old streak continues.
        setState((s) => {
          const yesterday = addDays(dayKey(), -1)
          const streak = s.lostStreak.value + s.streak
          return { ...s, notifications: pushNotes(s.notifications, [{ kind: 'repair', values: { n: streak } }]), gems: s.gems - price, streak, bestStreak: Math.max(s.bestStreak, streak), lostStreak: null, lastActiveDay: s.lastActiveDay && s.lastActiveDay > yesterday ? s.lastActiveDay : yesterday }
        })
        return true
      }
      setState((s) => ({
        ...s,
        gems: s.gems - price,
        shields: item === 'refill' ? MAX_SHIELDS : s.shields,
        freezes: item === 'freeze' ? s.freezes + 1 : s.freezes,
      }))
      return true
    },
    buyCosmetic: (id, price) => {
      if (state.gems < price || state.owned.includes(id)) return false
      setState((s) => ({ ...s, gems: s.gems - price, owned: [...s.owned, id] }))
      return true
    },
    // One rated puzzle: Elo-style update, like chess puzzle ratings.
    // The expected score depends on the gap between the learner and the question;
    // a win against a harder question gains more. Returns { delta, rating }.
    recordPuzzle: ({ topic, id, rating, correct }) => {
      const puzzles = { ...EMPTY.puzzles, ...state.puzzles }
      const start = rule('puzzleStart')
      const k = rule('puzzleK')
      const change = (current) => {
        const expected = 1 / (1 + 10 ** ((rating - current) / 400))
        return Math.round(k * ((correct ? 1 : 0) - expected))
      }
      const topicRating = puzzles.ratings[topic] ?? start
      const delta = change(topicRating)
      const ratings = { ...puzzles.ratings, [topic]: Math.max(100, topicRating + delta) }
      if (topic !== 'all') ratings.all = Math.max(100, (puzzles.ratings.all ?? start) + change(puzzles.ratings.all ?? start))
      const run = correct ? puzzles.run + 1 : 0
      const next = {
        ...puzzles,
        ratings,
        played: puzzles.played + 1,
        solved: puzzles.solved + (correct ? 1 : 0),
        run,
        bestRun: Math.max(puzzles.bestRun, run),
        recent: [id, ...puzzles.recent].slice(0, 40),
        log: [{ topic, rating: ratings[topic], delta, date: dayKey() }, ...puzzles.log].slice(0, 30),
      }
      setState((s) => ({ ...s, puzzles: next, week: { ...EMPTY.week, ...s.week, puzzles: (s.week.puzzles ?? 0) + 1 } }))
      return { delta, rating: ratings[topic] }
    },
    readNotifications: () => setState((s) => ({ ...s, notifications: (s.notifications ?? []).map((note) => ({ ...note, read: true })) })),
    clearNotifications: () => setState((s) => ({ ...s, notifications: [] })),
    recordCheckpointFail: (unitId) => setState((s) => ({ ...s, checkpointFails: { ...s.checkpointFails, [unitId]: (s.checkpointFails?.[unitId] ?? 0) + 1 } })),
    recordRush: (score) => setState((s) => ({ ...s, puzzles: { ...EMPTY.puzzles, ...s.puzzles, rushBest: Math.max(s.puzzles?.rushBest ?? 0, score) } })),
    equip: (kind, id) => setState((s) => ({ ...s, equipped: { ...s.equipped, [kind]: id } })),
    setUnlockAll: (on) => setState((s) => ({ ...s, unlockAll: on })),
    // Keeps the onboarding answers, deletes everything learned.
    resetProgress: () =>
      setState((s) =>
        refresh({ ...EMPTY, onboarded: s.onboarded, goal: s.goal, experience: s.experience, dailyGoal: s.dailyGoal, pledged: s.pledged, name: s.name }),
      ),
    // Replaces everything with an exported file's data (Settings > Your data).
    importData: (data) =>
      setState(() => {
        const clean = data && typeof data === 'object' && !Array.isArray(data) ? data : {}
        return refresh({
          ...EMPTY,
          ...clean,
          completed: Array.isArray(clean.completed) ? clean.completed.filter((k) => typeof k === 'string') : [],
          extras: Array.isArray(clean.extras) ? clean.extras.filter((k) => typeof k === 'string') : [],
          shields: Math.min(clean.shields ?? MAX_SHIELDS, MAX_SHIELDS),
        })
      }),
    deleteEverything: () => setState(refresh(EMPTY)),
  }

  const due = dueCardIds(state)
  const dueReviews = new Set([...state.mistakes, ...due]).size
  const value = { ...state, dueReviews, dueCards: due, ...actions }
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

// Any component can call useProgress() to read progress and change it.
export function useProgress() {
  return useContext(ProgressContext)
}
