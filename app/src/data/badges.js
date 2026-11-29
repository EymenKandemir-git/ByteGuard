// Badges (achievements). Each has a test that says whether it is earned,
// given the learner's progress. Text: profile.badges.<id>.title / .text
import { EVENTS } from './events.js'
import { CTF_IDS } from './extras.js'
import { TRACKS, allSteps, stepKey } from './units.js'

const CTF_COUNT = CTF_IDS.length

const unitDone = (p, unitId) => {
  const unit = TRACKS.flatMap((track) => track.units).find((item) => item.id === unitId)
  return Boolean(unit) && unit.steps.every((step) => p.completed.includes(stepKey(unit.id, step.id)))
}
const anyUnitDone = (p) => TRACKS.some((track) => track.units.some((unit) => unitDone(p, unit.id)))

export const BADGES = [
  { id: 'firstLesson', icon: 'Footprints', earned: (p) => p.completed.length >= 1 },
  { id: 'perfect', icon: 'Sparkles', earned: (p) => p.perfectCount >= 1 },
  { id: 'perfectionist', icon: 'Gem', earned: (p) => p.perfectCount >= 5 },
  { id: 'streak3', icon: 'Flame', earned: (p) => (p.bestStreak ?? p.streak) >= 3 },
  { id: 'streak7', icon: 'CalendarCheck', earned: (p) => (p.bestStreak ?? p.streak) >= 7 },
  { id: 'unitDone', icon: 'Medal', earned: anyUnitDone },
  { id: 'phishHunter', icon: 'Fish', earned: (p) => unitDone(p, 'scams') },
  { id: 'firewallBuilder', icon: 'BrickWall', earned: (p) => p.completed.includes('network/lab') },
  { id: 'sqlDefender', icon: 'Database', earned: (p) => p.completed.includes('webapps/lab') },
  { id: 'labRat', icon: 'FlaskConical', earned: (p) => allSteps('lab').every(({ unit, step }) => p.completed.includes(stepKey(unit.id, step.id))) },
  { id: 'nightOwl', icon: 'Moon', earned: (p) => Boolean(p.nightOwl) },
  { id: 'scout', icon: 'Star', earned: (p) => p.xp >= 500 },
  { id: 'analyst', icon: 'Search', earned: (p) => p.xp >= 2000 },
  // Blueprint badge name: "First Blood" = first CTF flag
  { id: 'firstBlood', icon: 'Flag', earned: (p) => (p.extras ?? []).some((id) => id.startsWith('ctf/')) },
  { id: 'ctfChampion', icon: 'Crown', earned: (p) => (p.extras ?? []).filter((id) => id.startsWith('ctf/')).length >= CTF_COUNT },
  { id: 'examReady', icon: 'ClipboardCheck', earned: (p) => (p.bestExam ?? 0) >= 80 },
  { id: 'puzzler', icon: 'Puzzle', earned: (p) => (p.puzzles?.solved ?? 0) >= 25 },
  { id: 'rating1000', icon: 'TrendingUp', earned: (p) => (p.puzzles?.ratings?.all ?? 0) >= 1000 },
  // Limited-time badges from the monthly events
  ...EVENTS.map((event) => ({ id: event.badge, icon: event.icon, limited: true, earned: (p) => (p.eventBadges ?? []).includes(event.id) })),
]
