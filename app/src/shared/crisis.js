// The daily "Zero-Day" crisis: which story belongs to which day, and its score.
// Used by the website and by the server (which re-scores the choices itself).
import { CRISES } from '../data/crises.js'

const DAY = /^\d{4}-\d{2}-\d{2}$/
export function validDay(day) {
  if (typeof day !== 'string' || !DAY.test(day)) return false
  const parsed = new Date(`${day}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === day
}

// Everyone gets the same story on the same date: the stories take turns.
export function crisisFor(day) {
  const n = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000)
  return CRISES[((n % CRISES.length) + CRISES.length) % CRISES.length]
}

// choices: the chosen option (0, 1, 2) for each stage. Returns 0-100, or null if impossible.
export function scoreCrisis(crisis, choices) {
  if (!Array.isArray(choices) || choices.length !== crisis.stages.length) return null
  let points = 0
  for (const [i, choice] of choices.entries()) {
    const option = crisis.stages[i].options[choice]
    if (!Number.isInteger(choice) || !option) return null
    points += option.points
  }
  return Math.round((points / (3 * crisis.stages.length)) * 100)
}

// A crisis text in the chosen language (English when it has no translation).
export const pick = (text, language) => text?.[language] ?? text?.en ?? ''
