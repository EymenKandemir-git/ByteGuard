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

// XP a learner earns the first time they finish each kind of step.
export const STEP_XP = { lesson: 100, lab: 200, checkpoint: 150, threat: 50 }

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
  const lessons = track.units.reduce(
    (total, unit) => total + unit.steps.filter((step) => step.type === 'lesson').length,
    0,
  )
  return { units: track.units.length, lessons }
}

// Works out whether each step is done, current (the next one to do) or locked.
// completed: list of finished step keys ("unitId/stepId").
export function withStatus(unit, completed = []) {
  let currentFound = false
  return unit.steps.map((step) => {
    if (completed.includes(stepKey(unit.id, step.id))) return { ...step, status: 'done' }
    if (!currentFound) {
      currentFound = true
      return { ...step, status: 'current' }
    }
    return { ...step, status: 'locked' }
  })
}
