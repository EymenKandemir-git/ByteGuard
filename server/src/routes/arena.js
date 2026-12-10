// The social games: ghost duels, the daily Zero-Day crisis and Red vs Blue.
// Every score is worked out again here from the learner's answers (with the
// same shared files the website uses), so a changed browser cannot fake one.
// Other learners are never shown by name, except the person who shared a
// "challenge a friend" link (they chose to share it).
import { randomBytes } from 'node:crypto'
import { Router } from 'express'
import { crisisFor, scoreCrisis, validDay } from '../../../app/src/shared/crisis.js'
import { scoreDuel, validSeed } from '../../../app/src/shared/duel.js'
import { db } from '../db.js'
import { requireUser } from '../middleware/auth.js'

const r = Router()
r.use(requireUser)

// Dates as the website writes them ('YYYY-MM-DD', the computer's own time zone).
const pad = (n) => String(n).padStart(2, '0')
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const addDays = (day, n) => {
  const d = new Date(`${day}T12:00:00`)
  d.setDate(d.getDate() + n)
  return dayKey(d)
}
// Monday of the week a day belongs to.
const weekOf = (day) => addDays(day, -((new Date(`${day}T12:00:00`).getDay() + 6) % 7))

// ---------- Ghost duels ----------
const publicRun = (row, withName) => ({
  id: row.id,
  seed: row.seed,
  choices: JSON.parse(row.choices),
  score: row.score,
  totalMs: row.total_ms,
  name: withName ? row.display_name : null,
})

// Save a finished duel. The answer says whether it beat the ghost it raced.
r.post('/duels/runs', (req, res) => {
  const { seed, choices } = req.body ?? {}
  const result = scoreDuel(seed, choices)
  if (!result) return res.status(400).json({ error: 'validation' })
  const id = randomBytes(9).toString('base64url')
  db.prepare('INSERT INTO duel_runs (id, user_id, seed, choices, score, total_ms, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    id,
    req.user.id,
    seed,
    JSON.stringify(choices.map(({ phish, ms }) => ({ phish, ms }))),
    result.score,
    result.totalMs,
    Date.now(),
  )
  // Keep the table small: only the newest 2000 runs.
  db.prepare('DELETE FROM duel_runs WHERE id IN (SELECT id FROM duel_runs ORDER BY created_at DESC LIMIT -1 OFFSET 2000)').run()
  res.status(201).json({ id, score: result.score, totalMs: result.totalMs })
})

// A random recent run by someone else, to race against (null when there is none yet).
r.get('/duels/ghost', (req, res) => {
  const row = db
    .prepare('SELECT * FROM (SELECT * FROM duel_runs WHERE user_id != ? ORDER BY created_at DESC LIMIT 50) ORDER BY RANDOM() LIMIT 1')
    .get(req.user.id)
  res.json({ ghost: row ? publicRun(row, false) : null })
})

// One run, opened from a "challenge a friend" link: shows the sharer's name.
r.get('/duels/runs/:id', (req, res) => {
  const row = db
    .prepare('SELECT duel_runs.*, users.display_name FROM duel_runs JOIN users ON users.id = duel_runs.user_id WHERE duel_runs.id = ?')
    .get(String(req.params.id))
  if (!row) return res.status(404).json({ error: 'not_found' })
  res.json({ run: { ...publicRun(row, true), mine: row.user_id === req.user.id } })
})

// ---------- Daily Zero-Day crisis ----------
// The day must be today, yesterday or tomorrow (learners live in different time zones).
const nearToday = (day) => [-1, 0, 1].some((n) => addDays(dayKey(), n) === day)

function crisisStats(day, userId) {
  const all = db.prepare('SELECT user_id, score FROM crisis_results WHERE day = ?').all(day)
  const mine = all.find((row) => row.user_id === userId)
  const average = all.length ? Math.round(all.reduce((sum, row) => sum + row.score, 0) / all.length) : 0
  const lower = mine ? all.filter((row) => row.score < mine.score).length : 0
  return {
    players: all.length,
    average,
    myScore: mine?.score ?? null,
    // Share of the OTHER players with a lower score (0-100)
    beat: mine && all.length > 1 ? Math.round((lower / (all.length - 1)) * 100) : null,
  }
}

r.post('/crisis/results', (req, res) => {
  const { day, choices } = req.body ?? {}
  if (!validDay(day) || !nearToday(day)) return res.status(400).json({ error: 'validation' })
  const crisis = crisisFor(day)
  const score = scoreCrisis(crisis, choices)
  if (score === null) return res.status(400).json({ error: 'validation' })
  // Only the first try of the day counts.
  db.prepare('INSERT OR IGNORE INTO crisis_results (user_id, day, crisis_id, score) VALUES (?, ?, ?, ?)').run(req.user.id, day, crisis.id, score)
  res.json(crisisStats(day, req.user.id))
})

r.get('/crisis/stats', (req, res) => {
  const day = String(req.query.day ?? '')
  if (!validDay(day)) return res.status(400).json({ error: 'validation' })
  res.json(crisisStats(day, req.user.id))
})

// ---------- Red Team vs Blue Team ----------
// Each week every learner who opens the Leagues page joins the smaller team.
// Teams are compared by average XP per member, so a smaller team can still win.
function weekXp(history, week) {
  let xp = 0
  for (let i = 0; i < 7; i++) xp += Number(history?.[addDays(week, i)] ?? 0) || 0
  return xp
}

function teamTotals(week) {
  const rows = db
    .prepare('SELECT team_members.user_id, team, data FROM team_members LEFT JOIN learn_progress ON learn_progress.user_id = team_members.user_id WHERE week = ?')
    .all(week)
  const teams = { red: { members: 0, xp: 0 }, blue: { members: 0, xp: 0 } }
  const byUser = {}
  for (const row of rows) {
    let history = {}
    try {
      history = JSON.parse(row.data ?? '{}').history ?? {}
    } catch {
      history = {}
    }
    const xp = weekXp(history, week)
    byUser[row.user_id] = xp
    teams[row.team].members += 1
    teams[row.team].xp += xp
  }
  for (const team of Object.values(teams)) team.average = team.members ? Math.round(team.xp / team.members) : 0
  return { teams, byUser }
}

r.get('/teams', (req, res) => {
  const week = weekOf(dayKey())
  let row = db.prepare('SELECT team FROM team_members WHERE user_id = ? AND week = ?').get(req.user.id, week)
  if (!row) {
    const counts = Object.fromEntries(
      db.prepare('SELECT team, COUNT(*) AS n FROM team_members WHERE week = ? GROUP BY team').all(week).map((c) => [c.team, c.n]),
    )
    const red = counts.red ?? 0
    const blue = counts.blue ?? 0
    const team = red === blue ? (Math.random() < 0.5 ? 'red' : 'blue') : red < blue ? 'red' : 'blue'
    db.prepare('INSERT OR IGNORE INTO team_members (user_id, week, team) VALUES (?, ?, ?)').run(req.user.id, week, team)
    row = { team }
  }
  const { teams, byUser } = teamTotals(week)
  const lastWeek = addDays(week, -7)
  const last = teamTotals(lastWeek).teams
  const lastWinner =
    last.red.members + last.blue.members === 0 ? null : last.red.average === last.blue.average ? 'draw' : last.red.average > last.blue.average ? 'red' : 'blue'
  res.json({
    week,
    endsOn: addDays(week, 6),
    team: row.team,
    myXp: byUser[req.user.id] ?? 0,
    red: teams.red,
    blue: teams.blue,
    lastWeek: lastWinner ? { winner: lastWinner, red: last.red.average, blue: last.blue.average } : null,
  })
})

export default r
