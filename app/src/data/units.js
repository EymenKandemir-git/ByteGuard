// The structure of the course: tracks → units → steps.
// Only ids are stored here. The visible text comes from the translation files:
//   learn.tracks.<trackId>.*            track title, outcome
//   learn.units.<unitId>.title / .description
//   learn.units.<unitId>.lessons.<stepId>
// The lesson content (cards and questions) is in src/content/<language>.json.
//
// step type: 'lesson' | 'lab' | 'checkpoint'
//   checkpoint = a test made from the questions of the unit's other steps
// stage: 'explorer' | 'practitioner' | 'specialist' (from the curriculum)

import { isUnitOn } from '../admin/store.js'
import { STEP_XP, THREATS, TRACKS } from '../shared/course.js'

// The course itself lives in shared/course.js (the server reads it too).
export { STEP_XP, THREATS, TRACKS }

// The units of a track that the admin has not hidden (Admin > Units).
export const visibleUnits = (track) => track.units.filter((unit) => isUnitOn(unit.id))

// "Threat of the Week": a short reading plus a quick check. The list of
// threats is in shared/course.js (the server needs it to check XP).
export const THREAT_OF_THE_WEEK = { unitId: 'threat', stepId: THREATS[0].id, type: 'threat' }

// The key used to remember a finished step, e.g. "accounts/reuse".
export const stepKey = (unitId, stepId) => `${unitId}/${stepId}`

// Finds a unit and step by their ids. Returns null if they don't exist.
export function findStep(unitId, stepId) {
  if (unitId === 'threat' && THREATS.some((threat) => threat.id === stepId)) {
    return { track: null, unit: null, step: { id: stepId, type: 'threat' } }
  }
  for (const track of TRACKS) {
    const unit = track.units.find((item) => item.id === unitId)
    const step = unit?.steps.find((item) => item.id === stepId)
    if (step) return { track, unit, step }
  }
  return null
}

export function findUnit(unitId) {
  for (const track of TRACKS) {
    const unit = track.units.find((item) => item.id === unitId)
    if (unit) return { track, unit }
  }
  return null
}

// All steps of one type (e.g. every lab) with their unit.
export function allSteps(type) {
  return TRACKS.flatMap((track) =>
    track.units.flatMap((unit) => unit.steps.filter((step) => step.type === type).map((step) => ({ track, unit, step }))),
  )
}

// Counts the units and the lessons (not labs/checkpoints) in a track.
export function trackStats(track) {
  const lessons = visibleUnits(track).reduce(
    (total, unit) => total + unit.steps.filter((step) => step.type === 'lesson').length,
    0,
  )
  return { units: visibleUnits(track).length, lessons }
}

// True when every step of the unit is finished.
export function isUnitComplete(unit, completed = []) {
  return unit.steps.every((step) => completed.includes(stepKey(unit.id, step.id)))
}

// Works out whether each step is done, current (the next one to do) or locked.
// completed: list of finished step keys ("unitId/stepId").
// A unit stays locked until every earlier unit in its track is finished.
// unlockAll (demo mode): steps that would be locked are 'open' instead.
export function withStatus(unit, completed = [], unlockAll = false) {
  const track = TRACKS.find((item) => item.units.some((other) => other.id === unit.id))
  // Hidden units don't block the ones after them.
  // In a track with domains, a unit only waits for Foundations and the earlier
  // units of its own domain. The capstone (and units without a domain) wait for
  // everything before them.
  const blocks = (other) =>
    !unit.domain || unit.domain === 'capstone' || other.domain === 'foundations' || other.domain === unit.domain
  const earlierUnits = visibleUnits(track).filter(
    (other) => track.units.indexOf(other) < track.units.indexOf(unit) && blocks(other),
  )
  const started = unit.steps.some((step) => completed.includes(stepKey(unit.id, step.id)))
  const unlocked = started || earlierUnits.every((other) => isUnitComplete(other, completed))
  let currentFound = !unlocked // when locked, no step can be "current"
  return unit.steps.map((step) => {
    if (completed.includes(stepKey(unit.id, step.id))) return { ...step, status: 'done' }
    if (!currentFound) {
      currentFound = true
      return { ...step, status: 'current' }
    }
    return { ...step, status: unlockAll ? 'open' : 'locked' }
  })
}
