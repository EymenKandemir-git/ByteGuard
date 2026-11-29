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

// The units of a track that the admin has not hidden (Admin > Units).
export const visibleUnits = (track) => track.units.filter((unit) => isUnitOn(unit.id))

// XP a learner earns the first time they finish each kind of step.
export const STEP_XP = { lesson: 100, lab: 200, checkpoint: 150, threat: 50, ctf: 50 }

export const TRACKS = [
  {
    id: 'track0',
    units: [
      {
        id: 'accounts',
        number: 1,
        stage: 'explorer',
        steps: [
          { id: 'reuse', type: 'lesson' },
          { id: 'passphrases', type: 'lesson' },
          { id: 'managers', type: 'lesson' },
          { id: 'mfa', type: 'lesson' },
          { id: 'lab', type: 'lab' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'scams',
        number: 2,
        stage: 'explorer',
        steps: [
          { id: 'phishing', type: 'lesson' },
          { id: 'links', type: 'lesson' },
          { id: 'pressure', type: 'lesson' },
          { id: 'calls', type: 'lesson' },
          { id: 'clicked', type: 'lesson' },
          { id: 'lab', type: 'lab' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'devices',
        number: 3,
        stage: 'explorer',
        steps: [
          { id: 'updates', type: 'lesson' },
          { id: 'locks', type: 'lesson' },
          { id: 'wifi', type: 'lesson' },
          { id: 'backups', type: 'lesson' },
          { id: 'apps', type: 'lesson' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'homenet',
        number: 4,
        stage: 'explorer',
        steps: [
          { id: 'router', type: 'lesson' },
          { id: 'vpn', type: 'lesson' },
          { id: 'smarthome', type: 'lesson' },
          { id: 'sharing', type: 'lesson' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'money',
        number: 5,
        stage: 'explorer',
        steps: [
          { id: 'shopping', type: 'lesson' },
          { id: 'cards', type: 'lesson' },
          { id: 'breach', type: 'lesson' },
          { id: 'identity', type: 'lesson' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'family',
        number: 6,
        stage: 'explorer',
        steps: [
          { id: 'privacy', type: 'lesson' },
          { id: 'oversharing', type: 'lesson' },
          { id: 'seniors', type: 'lesson' },
          { id: 'kids', type: 'lesson' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
    ],
  },
  {
    id: 'track1',
    units: [
      {
        id: 'mindset',
        number: 1,
        stage: 'explorer',
        steps: [
          { id: 'assets', type: 'lesson' },
          { id: 'cia', type: 'lesson' },
          { id: 'risk', type: 'lesson' },
          { id: 'attackers', type: 'lesson' },
          { id: 'surface', type: 'lesson' },
          { id: 'depth', type: 'lesson' },
          { id: 'ethics', type: 'lesson' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'network',
        number: 2,
        stage: 'explorer',
        steps: [
          { id: 'internet', type: 'lesson' },
          { id: 'ports', type: 'lesson' },
          { id: 'firewalls', type: 'lesson' },
          // kind: 'firewall' = the interactive firewall rules lab, not a quiz
          { id: 'lab', type: 'lab', kind: 'firewall' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'linux',
        number: 3,
        stage: 'practitioner',
        steps: [
          { id: 'whylinux', type: 'lesson' },
          { id: 'files', type: 'lesson' },
          { id: 'permissions', type: 'lesson' },
          { id: 'processes', type: 'lesson' },
          { id: 'logs', type: 'lesson' },
          // kind: 'terminal' = the simulated Linux terminal lab
          { id: 'lab', type: 'lab', kind: 'terminal' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'crypto',
        number: 4,
        stage: 'practitioner',
        steps: [
          { id: 'hashing', type: 'lesson' },
          { id: 'storing', type: 'lesson' },
          { id: 'symmetric', type: 'lesson' },
          { id: 'publickey', type: 'lesson' },
          { id: 'certificates', type: 'lesson' },
          // kind: 'hash' = the hash and certificate checker lab
          { id: 'lab', type: 'lab', kind: 'hash' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'webapps',
        number: 5,
        stage: 'practitioner',
        steps: [
          { id: 'web', type: 'lesson' },
          { id: 'databases', type: 'lesson' },
          { id: 'sql', type: 'lesson' },
          { id: 'injection', type: 'lesson' },
          { id: 'defences', type: 'lesson' },
          // kind: 'sql' = the interactive SQL injection lab
          { id: 'lab', type: 'lab', kind: 'sql' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
      {
        id: 'incident',
        number: 6,
        stage: 'specialist',
        steps: [
          { id: 'what', type: 'lesson' },
          { id: 'lifecycle', type: 'lesson' },
          { id: 'triage', type: 'lesson' },
          { id: 'readlogs', type: 'lesson' },
          { id: 'contain', type: 'lesson' },
          // kind: 'logs' = the Log Detective lab
          { id: 'lab', type: 'lab', kind: 'logs' },
          { id: 'checkpoint', type: 'checkpoint' },
        ],
      },
    ],
  },
]

// "Threat of the Week": a short reading plus a quick check.
export const THREAT_OF_THE_WEEK = { unitId: 'threat', stepId: 'smishing', type: 'threat' }

// The key used to remember a finished step, e.g. "accounts/reuse".
export const stepKey = (unitId, stepId) => `${unitId}/${stepId}`

// Finds a unit and step by their ids. Returns null if they don't exist.
export function findStep(unitId, stepId) {
  if (unitId === THREAT_OF_THE_WEEK.unitId && stepId === THREAT_OF_THE_WEEK.stepId) {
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
  const earlierUnits = visibleUnits(track).filter((other) => track.units.indexOf(other) < track.units.indexOf(unit))
  const unlocked = earlierUnits.every((other) => isUnitComplete(other, completed))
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
