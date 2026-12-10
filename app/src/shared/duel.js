// Ghost duels: a "Phish or Legit?" race against a recorded run of someone else.
// The same numbered "seed" always gives the same messages in the same order,
// so the player and the ghost answer exactly the same questions.
// Used by the website (to play) and by the server (to re-score every run, so a
// changed browser cannot report a fake score).
import { MESSAGES } from '../data/phishOrLegit.js'

export const DUEL_SIZE = 8
export const DUEL_MAX_MS = 5 * 60_000 // a run longer than 5 minutes is not accepted

// A small random-number generator that gives the same numbers for the same seed (mulberry32).
function seeded(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const newSeed = () => Math.floor(Math.random() * 2 ** 31)
export const validSeed = (seed) => Number.isInteger(seed) && seed >= 0 && seed < 2 ** 31

// The positions (in MESSAGES) of the duel's messages.
export function duelDeck(seed) {
  const random = seeded(seed)
  const order = MESSAGES.map((_, i) => i)
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order.slice(0, DUEL_SIZE)
}

// choices: [{ phish: true/false, ms: time since the start }], one per message, in order.
// Returns { score, totalMs, marks: [true/false per answer] }, or null if the run is impossible.
export function scoreDuel(seed, choices) {
  if (!validSeed(seed) || !Array.isArray(choices) || choices.length !== DUEL_SIZE) return null
  const deck = duelDeck(seed)
  let previous = 0
  const marks = []
  for (const [i, choice] of choices.entries()) {
    if (typeof choice?.phish !== 'boolean' || !Number.isInteger(choice.ms)) return null
    if (choice.ms < previous + 300 || choice.ms > DUEL_MAX_MS) return null // faster than a human can read
    previous = choice.ms
    marks.push(MESSAGES[deck[i]].phish === choice.phish)
  }
  return { score: marks.filter(Boolean).length, totalMs: previous, marks }
}

// 1 if run a beats run b, -1 if b wins, 0 for a draw: more right answers wins,
// and with the same number right, the faster run wins.
export function compareRuns(a, b) {
  if (a.score !== b.score) return a.score > b.score ? 1 : -1
  if (a.totalMs !== b.totalMs) return a.totalMs < b.totalMs ? 1 : -1
  return 0
}

// Byte's own ghost, used when nobody else has played yet (or without the server):
// 6 of 8 right, about 4-6 seconds per message.
export function botRun(seed) {
  const deck = duelDeck(seed)
  const random = seeded(seed + 7)
  let ms = 0
  const choices = deck.map((index, i) => {
    ms += 3800 + Math.round(random() * 2200)
    const right = i !== 2 && i !== 5
    return { phish: right ? MESSAGES[index].phish : !MESSAGES[index].phish, ms }
  })
  return { seed, choices, ...scoreDuel(seed, choices), bot: true }
}
