// One-click "Jury Presentation Mode" showcase preset (Feature #9).
// Backs up the user's real progress + portfolio in localStorage before loading
// a realistic mid-progress showcase profile for live competition demos.
import { TRACKS } from './data/units.js'
import { dayKey } from './progress.jsx'

const BACKUP_KEY = 'bg-real-backup-v1'
const PORTFOLIO_KEY = 'portfolio-v1'

const unitSteps = (unit) => unit.steps.map((step) => `${unit.id}/${step.id}`)
const addDays = (day, n) => {
  const d = new Date(`${day}T12:00:00`)
  d.setDate(d.getDate() + n)
  return dayKey(d)
}

export function isShowcaseActive() {
  try {
    return Boolean(localStorage.getItem(BACKUP_KEY))
  } catch {
    return false
  }
}

export function buildShowcaseProgress() {
  const today = dayKey()
  const track0Steps = TRACKS[0].units.flatMap(unitSteps)
  const track1Sample = ['mindset', 'internet', 'network', 'webapps', 'linux']
    .map((id) => TRACKS[1].units.find((u) => u.id === id))
    .filter(Boolean)
    .flatMap(unitSteps)

  const history = {}
  const sampleXp = [120, 210, 0, 150, 310, 180, 90, 240, 110, 0, 200, 340, 160, 130, 260, 190, 220, 140, 280, 175, 210, 150, 310, 190, 240, 200, 270, 320]
  sampleXp.forEach((val, idx) => {
    const day = addDays(today, idx - (sampleXp.length - 1))
    if (val > 0) history[day] = val
  })

  return {
    onboarded: true,
    goal: 'career',
    experience: 'some',
    dailyGoal: 100,
    pledged: true,
    name: 'ByteGuard Demo',
    xp: 4820,
    gems: 340,
    shields: 5,
    streak: 14,
    bestStreak: 19,
    lastActiveDay: today,
    freezes: 2,
    completed: [...track0Steps, ...track1Sample, 'threat/moveit', 'threat/stuxnet', 'threat/changehealth', 'threat/xzutils'],
    extras: ['lab/cracker', 'lab/cloud', 'lab/code', 'ctf/base64', 'ctf/caesar', 'ctf/source', 'ctf/hash'],
    challengeCompleted: ['network/lab', 'webapps/lab'],
    certDates: { track0: addDays(today, -5) },
    perfectCount: 16,
    mistakes: ['network/ports/2', 'webapps/injection/1'],
    skills: {
      accounts: { answered: 24, correct: 23 },
      scams: { answered: 22, correct: 20 },
      devices: { answered: 20, correct: 19 },
      mindset: { answered: 18, correct: 17 },
      internet: { answered: 16, correct: 15 },
      network: { answered: 24, correct: 21 },
      webapps: { answered: 28, correct: 25 },
      linux: { answered: 22, correct: 20 },
    },
    history,
    bestPhish: 16,
    bestExam: 95,
    placementDone: true,
    puzzles: {
      ratings: { all: 1142, network: 1180, webapps: 1125, accounts: 1210 },
      played: 34,
      solved: 29,
      run: 6,
      bestRun: 9,
      recent: [],
      rushBest: 14,
      log: [],
    },
    day: { date: today, xp: 320, labs: 2, perfect: 2, claimed: ['earnXp', 'perfect'], session: true },
    week: { id: today, xp: 1420, lessons: 12, labs: 4, puzzles: 15, claimed: ['weekXp'] },
    owned: ['teal', 'none', 'violet', 'emerald', 'crown', 'headphones'],
    equipped: { color: 'violet', accessory: 'crown' },
    unlockAll: true,
  }
}

export function activateShowcase(importData) {
  try {
    if (!localStorage.getItem(BACKUP_KEY)) {
      const backup = {
        progress: localStorage.getItem('progress-v1'),
        portfolio: localStorage.getItem(PORTFOLIO_KEY),
      }
      localStorage.setItem(BACKUP_KEY, JSON.stringify(backup))
    }
    const samplePortfolio = {
      'webapps/lab': {
        goal: 'Test login form against SQL injection and verify parameterised query remediation.',
        did: "Submitted admin' -- to bypass authentication, then enabled parameterised placeholders.",
        found: 'Unsanitised string concatenation allowed arbitrary WHERE-clause injection.',
        defend: 'Always use prepared statements / parameterised queries and least-privilege DB accounts.',
        updated: new Date().toISOString(),
      },
      'network/lab': {
        goal: 'Configure ordered firewall rules with default-deny to allow HTTPS while blocking Telnet.',
        did: 'Created explicit allow rule for TCP 443 and placed deny-all rule at the bottom.',
        found: 'Rule order matters: first-match semantics mean specific allows must precede default deny.',
        defend: 'Audit firewall rule ordering regularly and disable cleartext legacy protocols.',
        updated: new Date().toISOString(),
      },
    }
    localStorage.setItem(PORTFOLIO_KEY, JSON.stringify(samplePortfolio))
  } catch {
    // Ignore storage quota errors
  }
  importData(buildShowcaseProgress())
}

export function restoreRealProgress(importData) {
  try {
    const raw = localStorage.getItem(BACKUP_KEY)
    if (!raw) return
    const backup = JSON.parse(raw)
    if (backup.portfolio === null) localStorage.removeItem(PORTFOLIO_KEY)
    else if (typeof backup.portfolio === 'string') localStorage.setItem(PORTFOLIO_KEY, backup.portfolio)
    localStorage.removeItem(BACKUP_KEY)
    if (backup.progress) importData(JSON.parse(backup.progress))
  } catch {
    localStorage.removeItem(BACKUP_KEY)
  }
}
