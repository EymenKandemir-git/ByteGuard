// Things worked out from the learner's progress:
// - nextStep: the next lesson on the path (blueprint #60, next-best lesson)
// - weakestUnit: the unit with the lowest accuracy (a "weak spot" to practise)
// - securityScore: one score from 0 to 1000 (blueprint #64, Security Score)
import { CTF_IDS, EXTRA_LABS } from './data/extras.js'
import { TRACKS, allSteps, stepKey, visibleUnits, withStatus } from './data/units.js'
import { dayKey } from './progress.jsx'

const ALL_UNITS = TRACKS.flatMap((track) => track.units)

// The next step to do in a track: { unit, step } or null when the track is finished.
export function nextStep(completed, trackId) {
  const track = TRACKS.find((item) => item.id === trackId) ?? TRACKS[0]
  for (const unit of visibleUnits(track)) {
    const step = withStatus(unit, completed).find((item) => item.status === 'current')
    if (step) return { unit, step }
  }
  return null
}

// Accuracy (0-100) per unit, only for units with enough answers to judge.
export function unitAccuracy(skills, minAnswers = 4) {
  return ALL_UNITS.map((unit) => {
    const skill = skills[unit.id]
    if (!skill || skill.answered < minAnswers) return null
    return { unit, percent: Math.round((skill.correct / skill.answered) * 100) }
  }).filter(Boolean)
}

// The unit the learner finds hardest (below 80%), or null.
export function weakestUnit(skills) {
  const weak = unitAccuracy(skills).filter((entry) => entry.percent < 80)
  weak.sort((a, b) => a.percent - b.percent)
  return weak[0] ?? null
}

// ---------- Security Score ----------
// Four parts, each 0..1, weighted into a score out of 1000:
//   knowledge   share of the learning path finished                 40%
//   accuracy    share of first answers right (needs 40+ answers)    25%
//   consistency days with practice in the last 4 weeks (20 = full)  20%
//   hands-on    labs and CTF flags done                             15%
export const SCORE_WEIGHTS = { knowledge: 0.4, accuracy: 0.25, consistency: 0.2, handsOn: 0.15 }
export const SCORE_LEVELS = [
  { id: 'starter', min: 0 },
  { id: 'developing', min: 200 },
  { id: 'capable', min: 400 },
  { id: 'strong', min: 600 },
  { id: 'expert', min: 800 },
]

export function securityScore(progress) {
  const pathSteps = ALL_UNITS.flatMap((unit) => unit.steps.map((step) => stepKey(unit.id, step.id)))
  const knowledge = pathSteps.filter((key) => progress.completed.includes(key)).length / pathSteps.length

  const totals = Object.values(progress.skills).reduce((sum, skill) => ({ answered: sum.answered + skill.answered, correct: sum.correct + skill.correct }), { answered: 0, correct: 0 })
  const accuracy = totals.answered ? (totals.correct / totals.answered) * Math.min(1, totals.answered / 40) : 0

  const today = new Date()
  let activeDays = 0
  for (let i = 0; i < 28; i++) {
    const date = new Date(today)
    date.setDate(today.getDate() - i)
    if ((progress.history[dayKey(date)] ?? 0) > 0) activeDays++
  }
  const consistency = Math.min(1, activeDays / 20)

  const labs = allSteps('lab').map(({ unit, step }) => stepKey(unit.id, step.id))
  const labsDone = labs.filter((key) => progress.completed.includes(key)).length
  const extras = progress.extras ?? []
  const handsOnTotal = labs.length + EXTRA_LABS.length + CTF_IDS.length
  const handsOn = Math.min(1, (labsDone + extras.length) / handsOnTotal)

  const parts = { knowledge, accuracy, consistency, handsOn }
  const score = Math.round(1000 * Object.entries(SCORE_WEIGHTS).reduce((sum, [id, weight]) => sum + weight * parts[id], 0))
  let level = SCORE_LEVELS[0]
  for (const entry of SCORE_LEVELS) if (score >= entry.min) level = entry
  return { score, level: level.id, parts, activeDays }
}

// ---------- Skill mastery (curriculum "mastery rules") ----------
// A number from 0 to 1 per unit: first-answer accuracy x share of the unit
// finished x freshness (reviews not left overdue for more than a week).
// A unit counts as mastered at 0.85 or more; spaced review keeps it there.
export const MASTERED = 0.85

export function unitMastery(unit, progress) {
  const skill = progress.skills[unit.id]
  if (!skill?.answered) return null
  const accuracy = skill.correct / skill.answered
  const share = unit.steps.filter((step) => progress.completed.includes(stepKey(unit.id, step.id))).length / unit.steps.length
  const weekAgo = dayKey(new Date(Date.now() - 7 * 86400000))
  const cards = Object.entries(progress.cards).filter(([id]) => id.startsWith(`${unit.id}/`))
  const fresh = cards.length ? cards.filter(([, card]) => card.due >= weekAgo).length / cards.length : 1
  return accuracy * share * (0.7 + 0.3 * fresh)
}
