// The social games: ghost duels, the daily Zero-Day crisis, Red vs Blue and
// the weekly leagues.
// Every score is worked out again here from the learner's answers (with the
// same shared files the website uses), so a changed browser cannot fake one.
// Other learners are never shown by name, except the person who shared a
// "challenge a friend" link, and league members who switched on "show my name"
// (they chose to share it).
import { Router } from 'express'
import { crisisFor, scoreCrisis, validDay } from '../../../app/src/shared/crisis.js'
import { scoreDuel } from '../../../app/src/shared/duel.js'
import { db } from '../db.js'
import { saveRun } from '../lib/duelRuns.js'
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
  id: withName ? row.id : null,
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
  const id = saveRun(req.user.id, seed, choices, result)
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
  for (let i = 0; i < 7; i++) xp += Math.min(LEAGUE.dayCap, Math.max(0, Number(history?.[addDays(week, i)] ?? 0) || 0))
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

// ---------- Weekly leagues ----------
// Groups of up to 30 learners of the same tier race for XP from Monday to
// Sunday. When a learner opens the league in a new week, last week's place
// decides the new tier: the top 5 move up, the bottom 5 move down (only in
// groups big enough for both), and nobody moves after a week without XP at
// the top. XP counts at most DAY_CAP per day, so one changed browser cannot
// jump to first place with a made-up number.
export const LEAGUE = { tiers: 5, groupSize: 20, move: 5, dayCap: 2000 }

function cappedWeekXp(history, week) {
  let xp = 0
  for (let i = 0; i < 7; i++) xp += Math.min(LEAGUE.dayCap, Math.max(0, Number(history?.[addDays(week, i)] ?? 0) || 0))
  return xp
}

// Everyone in one group with their XP for that week, best first.
// Equal XP: whoever joined the group first stays ahead.
function standing(week, tier, grp) {
  const rows = db
    .prepare(
      `SELECT m.rowid AS joined, m.user_id, u.display_name, p.data, b.color, b.accessory
       FROM league_members m JOIN users u ON u.id = m.user_id
       LEFT JOIN learn_progress p ON p.user_id = m.user_id
       LEFT JOIN byte_profile b ON b.user_id = m.user_id
       WHERE m.week = ? AND m.tier = ? AND m.grp = ?`,
    )
    .all(week, tier, grp)
  return rows
    .map((row) => {
      let state = {}
      try {
        state = JSON.parse(row.data ?? '{}') ?? {}
      } catch {
        state = {}
      }
      return {
        userId: row.user_id,
        joined: row.joined,
        name: row.display_name,
        showName: state.leagueName === true,
        xp: cappedWeekXp(state.history, week),
        color: row.color ?? 'teal',
        accessory: row.accessory ?? 'none',
      }
    })
    .sort((a, b) => b.xp - a.xp || a.joined - b.joined)
}

// Where a learner ends up after a finished week: 1 = up, -1 = down, 0 = stays.
function moveAfter(rows, userId, tier) {
  const index = rows.findIndex((row) => row.userId === userId)
  if (index < 0) return 0
  const big = rows.length > LEAGUE.move * 2
  if (index < LEAGUE.move && rows[index].xp > 0 && tier < LEAGUE.tiers - 1) return 1
  if (tier > 0 && (rows[index].xp === 0 || (big && index >= rows.length - LEAGUE.move))) return -1
  return 0
}

function joinLeague(userId, week) {
  const now = db.prepare('SELECT tier, grp FROM league_members WHERE user_id = ? AND week = ?').get(userId, week)
  if (now) return now
  const last = db.prepare('SELECT week, tier, grp FROM league_members WHERE user_id = ? AND week < ? ORDER BY week DESC LIMIT 1').get(userId, week)
  let tier = 0
  if (last) {
    // Straight after last week: move up or down. After a longer break: keep the tier.
    tier = last.tier + (last.week === addDays(week, -7) ? moveAfter(standing(last.week, last.tier, last.grp), userId, last.tier) : 0)
  }
  const groups = db.prepare('SELECT grp, COUNT(*) AS n FROM league_members WHERE week = ? AND tier = ? GROUP BY grp ORDER BY grp').all(week, tier)
  const open = groups.find((g) => g.n < LEAGUE.groupSize)
  const grp = open ? open.grp : groups.length ? groups[groups.length - 1].grp + 1 : 0
  db.prepare('INSERT OR IGNORE INTO league_members (user_id, week, tier, grp) VALUES (?, ?, ?, ?)').run(userId, week, tier, grp)
  return db.prepare('SELECT tier, grp FROM league_members WHERE user_id = ? AND week = ?').get(userId, week)
}

r.get('/league', (req, res) => {
  const week = weekOf(dayKey())
  const me = joinLeague(req.user.id, week)
  const rows = standing(week, me.tier, me.grp)
  const before = db.prepare('SELECT tier FROM league_members WHERE user_id = ? AND week = ?').get(req.user.id, addDays(week, -7))
  res.json({
    week,
    endsOn: addDays(week, 6),
    tier: me.tier,
    ...LEAGUE,
    // Names only for learners who chose to show theirs (and always your own).
    rows: rows.map((row, index) => ({
      rank: index + 1,
      me: row.userId === req.user.id,
      name: row.userId === req.user.id || row.showName ? row.name : null,
      xp: row.xp,
      color: row.color,
      accessory: row.accessory,
    })),
    lastWeek: before ? (me.tier > before.tier ? 'up' : me.tier < before.tier ? 'down' : 'stay') : null,
  })
})

export default r
