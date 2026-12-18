// CTF Teams (max 10 members), Deduplicated Team Leaderboard, Official Solve Sync,
// and Community CTF Hub (salted flag hashing, dry-run proof-of-solve gate,
// server-side submission rate limiting, voting & moderation lifecycle).
import { randomBytes } from 'node:crypto'
import { Router } from 'express'
import { CTF_OFFICIAL_TIERS, CTF_TIER_POINTS } from '../../../app/src/shared/course.js'
import { db, isConstraintError, transaction } from '../db.js'
import { hashPassword, verifyPassword } from '../lib/password.js'
import { requireUser } from '../middleware/auth.js'

const r = Router()
r.use(requireUser)

const TEAM_MAX_MEMBERS = 10
const VALID_EMBLEMS = new Set(['shield', 'terminal', 'flame', 'cpu', 'radar', 'lock', 'bolt', 'skull'])
const VALID_CATEGORIES = new Set(['web', 'crypto', 'reversing', 'forensics', 'osint', 'misc'])
const VALID_DIFFICULTIES = new Set(['easy', 'medium', 'hard', 'very_hard'])
const VALID_STATUSES = new Set(['unverified', 'verified', 'under_review'])
const FLAG_RE = /^BG\{[^\s{}]{3,80}\}$/i
const VERIFY_NET_VOTES = 3
const QUARANTINE_REPORTS = 3

// Server-side flag submission rate limit: max 5 attempts per 60s per (user, challenge).
// Write endpoints (community publish & team join/create) also have a 15-min window limit
// to prevent scrypt CPU abuse, DB spam, and invite-code brute-forcing.
const RATE_WINDOW_MS = 60_000
const WRITE_WINDOW_MS = 15 * 60_000
const MAX_CHALLENGES_PER_USER = 25
const submitAttempts = new Map()
const writeAttempts = new Map()

function checkWindow(store, key, limit, windowMs) {
  const now = Date.now()
  const recent = (store.get(key) ?? []).filter((ts) => now - ts < windowMs)
  if (recent.length >= limit) {
    store.set(key, recent)
    const retryAfter = Math.max(1, Math.ceil((windowMs - (now - recent[0])) / 1000))
    return { limited: true, retryAfter }
  }
  recent.push(now)
  store.set(key, recent)
  if (store.size > 5000) {
    for (const [k, list] of store) {
      if (!list.some((ts) => now - ts < windowMs)) store.delete(k)
    }
  }
  return { limited: false, retryAfter: 0 }
}

function checkRateLimit(userId, challengeKey) {
  const max = Math.max(1, Number(process.env.CTF_RATE_LIMIT ?? 5))
  return checkWindow(submitAttempts, `${userId}:${challengeKey}`, max, RATE_WINDOW_MS)
}

function checkWriteLimit(userId, bucket, defaultMax) {
  const max = Math.max(1, Number(process.env.CTF_WRITE_RATE_LIMIT ?? defaultMax))
  return checkWindow(writeAttempts, `${userId}:${bucket}`, max, WRITE_WINDOW_MS)
}

const cleanText = (value, max) =>
  String(value ?? '')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .trim()
    .slice(0, max)

function makeInviteCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = randomBytes(8)
  let out = ''
  for (let i = 0; i < 8; i++) out += alphabet[bytes[i] % alphabet.length]
  return out
}

// Compute every user's unique solved challenge keys -> points (combining ctf_solves
// and legacy official solves saved in completed_steps as "extra:ctf/<id>").
function buildSolveMap() {
  const byUser = new Map()
  const ensure = (uid) => {
    let map = byUser.get(uid)
    if (!map) {
      map = new Map()
      byUser.set(uid, map)
    }
    return map
  }
  for (const row of db.prepare('SELECT user_id, challenge_key, points, solved_at FROM ctf_solves').all()) {
    ensure(row.user_id).set(row.challenge_key, { points: row.points, solvedAt: row.solved_at })
  }
  for (const row of db.prepare("SELECT user_id, step_key FROM completed_steps WHERE step_key LIKE 'extra:ctf/%'").all()) {
    const id = row.step_key.slice('extra:ctf/'.length)
    const tier = CTF_OFFICIAL_TIERS[id]
    if (!tier) continue
    const key = `official:${id}`
    const map = ensure(row.user_id)
    if (!map.has(key)) map.set(key, { points: CTF_TIER_POINTS[tier], solvedAt: 0 })
  }
  return byUser
}

// Compute deduplicated score for a set of member user IDs: each unique flag counts once
// at the highest points earned among teammates.
function scoreTeamMembers(memberIds, solveMap) {
  const uniqueFlags = new Map()
  for (const uid of memberIds) {
    const solves = solveMap.get(uid)
    if (!solves) continue
    for (const [key, info] of solves) {
      const prev = uniqueFlags.get(key)
      if (!prev || info.points > prev.points) uniqueFlags.set(key, info)
    }
  }
  let score = 0
  let lastSolve = 0
  for (const info of uniqueFlags.values()) {
    score += info.points
    if (info.solvedAt > lastSolve) lastSolve = info.solvedAt
  }
  return { score, uniqueFlags: uniqueFlags.size, lastSolve }
}

function getUserMembership(userId) {
  return db
    .prepare(
      `SELECT m.team_id, m.role, m.joined_at, t.name, t.tag, t.emblem, t.bio, t.invite_code, t.captain_id, t.created_at
       FROM ctf_team_members m JOIN ctf_teams t ON t.id = m.team_id
       WHERE m.user_id = ?`,
    )
    .get(userId)
}

function teamDetails(teamId, viewerId, solveMap) {
  const team = db.prepare('SELECT * FROM ctf_teams WHERE id = ?').get(teamId)
  if (!team) return null
  const members = db
    .prepare(
      `SELECT m.user_id, m.role, m.joined_at, u.display_name
       FROM ctf_team_members m JOIN users u ON u.id = m.user_id
       WHERE m.team_id = ?
       ORDER BY CASE m.role WHEN 'captain' THEN 0 WHEN 'co_leader' THEN 1 ELSE 2 END, m.joined_at ASC`,
    )
    .all(teamId)
  const viewer = members.find((m) => m.user_id === viewerId)
  const canManage = viewer?.role === 'captain' || viewer?.role === 'co_leader'
  const totals = scoreTeamMembers(
    members.map((m) => m.user_id),
    solveMap,
  )
  const requests = canManage
    ? db
        .prepare(
          `SELECT r.id, r.user_id, r.message, r.created_at, u.display_name
           FROM ctf_team_requests r JOIN users u ON u.id = r.user_id
           WHERE r.team_id = ? AND r.status = 'pending'
           ORDER BY r.created_at ASC`,
        )
        .all(teamId)
        .map((row) => ({
          id: row.id,
          userId: row.user_id,
          displayName: row.display_name,
          message: row.message,
          createdAt: row.created_at,
        }))
    : []
  return {
    id: team.id,
    name: team.name,
    tag: team.tag,
    emblem: team.emblem,
    bio: team.bio,
    inviteCode: canManage ? team.invite_code : null,
    captainId: team.captain_id,
    myRole: viewer?.role ?? null,
    memberCount: members.length,
    maxMembers: TEAM_MAX_MEMBERS,
    score: totals.score,
    uniqueFlags: totals.uniqueFlags,
    members: members.map((m) => {
      const solves = solveMap.get(m.user_id)
      return {
        userId: m.user_id,
        displayName: m.display_name,
        role: m.role,
        joinedAt: m.joined_at,
        solvedCount: solves ? solves.size : 0,
        me: m.user_id === viewerId,
      }
    }),
    requests,
  }
}

function buildLeaderboard(solveMap) {
  const teams = db.prepare('SELECT id, name, tag, emblem, bio, created_at FROM ctf_teams').all()
  const allMembers = db.prepare('SELECT team_id, user_id FROM ctf_team_members').all()
  const membersByTeam = new Map()
  for (const row of allMembers) {
    let list = membersByTeam.get(row.team_id)
    if (!list) {
      list = []
      membersByTeam.set(row.team_id, list)
    }
    list.push(row.user_id)
  }
  return teams
    .map((team) => {
      const ids = membersByTeam.get(team.id) ?? []
      const totals = scoreTeamMembers(ids, solveMap)
      return {
        id: team.id,
        name: team.name,
        tag: team.tag,
        emblem: team.emblem,
        bio: team.bio,
        memberCount: ids.length,
        maxMembers: TEAM_MAX_MEMBERS,
        score: totals.score,
        uniqueFlags: totals.uniqueFlags,
        createdAt: team.created_at,
      }
    })
    .sort((a, b) => b.score - a.score || b.uniqueFlags - a.uniqueFlags || a.createdAt - b.createdAt)
    .map((row, idx) => ({ ...row, rank: idx + 1 }))
}

// ---------- Official solve sync ----------
r.post('/official/:id/solve', (req, res) => {
  const id = String(req.params.id ?? '').trim()
  const tier = CTF_OFFICIAL_TIERS[id]
  if (!tier) return res.status(404).json({ error: 'not_found' })
  const base = CTF_TIER_POINTS[tier]
  const hintsUsed = Math.max(0, Math.min(3, Math.trunc(Number(req.body?.hintsUsed) || 0)))
  const deduction = Math.min(Math.floor(base * 0.5), Math.max(0, Math.trunc(Number(req.body?.hintPenalty) || 0)))
  const points = Math.max(Math.floor(base * 0.5), base - deduction)
  db.prepare(
    `INSERT OR IGNORE INTO ctf_solves (user_id, challenge_key, points, hints_used, solved_at)
     VALUES (?, ?, ?, ?, ?)`,
  ).run(req.user.id, `official:${id}`, points, hintsUsed, Date.now())
  res.json({ ok: true, points })
})

// ---------- Teams & Leaderboard ----------
r.get('/teams', (req, res) => {
  const solveMap = buildSolveMap()
  const membership = getUserMembership(req.user.id)
  const myTeam = membership ? teamDetails(membership.team_id, req.user.id, solveMap) : null
  const leaderboard = buildLeaderboard(solveMap)
  const myRequests = db
    .prepare(
      `SELECT r.id, r.team_id, r.status, r.created_at, t.name, t.tag
       FROM ctf_team_requests r JOIN ctf_teams t ON t.id = r.team_id
       WHERE r.user_id = ? AND r.status = 'pending'`,
    )
    .all(req.user.id)
    .map((row) => ({ id: row.id, teamId: row.team_id, teamName: row.name, teamTag: row.tag, createdAt: row.created_at }))
  const mySolves = solveMap.get(req.user.id)
  let myScore = 0
  if (mySolves) for (const info of mySolves.values()) myScore += info.points
  res.json({
    myTeam,
    myRequests,
    myScore,
    mySolvedCount: mySolves ? mySolves.size : 0,
    maxMembers: TEAM_MAX_MEMBERS,
    leaderboard,
  })
})

r.post('/teams', (req, res) => {
  const rl = checkWriteLimit(req.user.id, 'team_write', 20)
  if (rl.limited) return res.status(429).json({ error: 'rate_limited', retryAfter: rl.retryAfter })
  const name = cleanText(req.body?.name, 36)
  const tag = cleanText(req.body?.tag, 6).toUpperCase()
  const emblem = VALID_EMBLEMS.has(req.body?.emblem) ? req.body.emblem : 'shield'
  const bio = cleanText(req.body?.bio, 240)
  if (name.length < 3) return res.status(400).json({ error: 'team_name_invalid' })
  if (!/^[A-Z0-9]{2,6}$/.test(tag)) return res.status(400).json({ error: 'team_tag_invalid' })
  if (getUserMembership(req.user.id)) return res.status(409).json({ error: 'already_in_team' })

  const now = Date.now()
  let teamId
  try {
    teamId = transaction(() => {
      const inviteCode = makeInviteCode()
      const info = db
        .prepare('INSERT INTO ctf_teams (name, tag, emblem, bio, invite_code, captain_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(name, tag, emblem, bio, inviteCode, req.user.id, now)
      const id = Number(info.lastInsertRowid)
      db.prepare("INSERT INTO ctf_team_members (team_id, user_id, role, joined_at) VALUES (?, ?, 'captain', ?)").run(id, req.user.id, now)
      db.prepare("DELETE FROM ctf_team_requests WHERE user_id = ? AND status = 'pending'").run(req.user.id)
      return id
    })
  } catch (error) {
    if (isConstraintError(error)) return res.status(409).json({ error: 'team_name_or_tag_taken' })
    throw error
  }
  const solveMap = buildSolveMap()
  res.status(201).json({ team: teamDetails(teamId, req.user.id, solveMap) })
})

r.post('/teams/join', (req, res) => {
  const rl = checkWriteLimit(req.user.id, 'team_join', 20)
  if (rl.limited) return res.status(429).json({ error: 'rate_limited', retryAfter: rl.retryAfter })
  const code = cleanText(req.body?.inviteCode, 16).toUpperCase()
  if (!code) return res.status(400).json({ error: 'invalid_invite' })
  if (getUserMembership(req.user.id)) return res.status(409).json({ error: 'already_in_team' })

  const result = transaction(() => {
    const team = db.prepare('SELECT id FROM ctf_teams WHERE invite_code = ?').get(code)
    if (!team) return { error: 'invalid_invite', status: 404 }
    const count = db.prepare('SELECT COUNT(*) AS n FROM ctf_team_members WHERE team_id = ?').get(team.id).n
    if (count >= TEAM_MAX_MEMBERS) return { error: 'team_full', status: 409 }
    db.prepare("INSERT INTO ctf_team_members (team_id, user_id, role, joined_at) VALUES (?, ?, 'member', ?)").run(team.id, req.user.id, Date.now())
    db.prepare("DELETE FROM ctf_team_requests WHERE user_id = ? AND status = 'pending'").run(req.user.id)
    return { teamId: team.id }
  })
  if (result.error) return res.status(result.status).json({ error: result.error })
  const solveMap = buildSolveMap()
  res.json({ team: teamDetails(result.teamId, req.user.id, solveMap) })
})

r.post('/teams/:id/request', (req, res) => {
  const rl = checkWriteLimit(req.user.id, 'team_req', 20)
  if (rl.limited) return res.status(429).json({ error: 'rate_limited', retryAfter: rl.retryAfter })
  const teamId = Number(req.params.id)
  if (!Number.isInteger(teamId)) return res.status(400).json({ error: 'validation' })
  if (getUserMembership(req.user.id)) return res.status(409).json({ error: 'already_in_team' })
  const team = db.prepare('SELECT id FROM ctf_teams WHERE id = ?').get(teamId)
  if (!team) return res.status(404).json({ error: 'not_found' })
  const count = db.prepare('SELECT COUNT(*) AS n FROM ctf_team_members WHERE team_id = ?').get(teamId).n
  if (count >= TEAM_MAX_MEMBERS) return res.status(409).json({ error: 'team_full' })
  const message = cleanText(req.body?.message, 160)
  db.prepare(
    `INSERT INTO ctf_team_requests (team_id, user_id, message, status, created_at)
     VALUES (?, ?, ?, 'pending', ?)
     ON CONFLICT(team_id, user_id) DO UPDATE SET message = excluded.message, status = 'pending', created_at = excluded.created_at`,
  ).run(teamId, req.user.id, message, Date.now())
  res.status(201).json({ ok: true })
})

r.post('/teams/:id/requests/:requestId', (req, res) => {
  const teamId = Number(req.params.id)
  const requestId = Number(req.params.requestId)
  const action = req.body?.action
  if (!Number.isInteger(teamId) || !Number.isInteger(requestId) || (action !== 'accept' && action !== 'reject')) {
    return res.status(400).json({ error: 'validation' })
  }
  const actor = db.prepare('SELECT role FROM ctf_team_members WHERE team_id = ? AND user_id = ?').get(teamId, req.user.id)
  if (!actor || (actor.role !== 'captain' && actor.role !== 'co_leader')) return res.status(403).json({ error: 'forbidden' })

  const outcome = transaction(() => {
    const request = db.prepare("SELECT * FROM ctf_team_requests WHERE id = ? AND team_id = ? AND status = 'pending'").get(requestId, teamId)
    if (!request) return { error: 'not_found', status: 404 }
    if (action === 'reject') {
      db.prepare("UPDATE ctf_team_requests SET status = 'rejected' WHERE id = ?").run(requestId)
      return { ok: true }
    }
    const existing = db.prepare('SELECT team_id FROM ctf_team_members WHERE user_id = ?').get(request.user_id)
    if (existing) {
      db.prepare("UPDATE ctf_team_requests SET status = 'rejected' WHERE id = ?").run(requestId)
      return { error: 'already_in_team', status: 409 }
    }
    const count = db.prepare('SELECT COUNT(*) AS n FROM ctf_team_members WHERE team_id = ?').get(teamId).n
    if (count >= TEAM_MAX_MEMBERS) return { error: 'team_full', status: 409 }
    db.prepare("INSERT INTO ctf_team_members (team_id, user_id, role, joined_at) VALUES (?, ?, 'member', ?)").run(teamId, request.user_id, Date.now())
    db.prepare("UPDATE ctf_team_requests SET status = 'accepted' WHERE id = ?").run(requestId)
    db.prepare("DELETE FROM ctf_team_requests WHERE user_id = ? AND status = 'pending'").run(request.user_id)
    return { ok: true }
  })
  if (outcome.error) return res.status(outcome.status).json({ error: outcome.error })
  const solveMap = buildSolveMap()
  res.json({ team: teamDetails(teamId, req.user.id, solveMap) })
})

r.post('/teams/:id/invite/rotate', (req, res) => {
  const teamId = Number(req.params.id)
  const actor = db.prepare('SELECT role FROM ctf_team_members WHERE team_id = ? AND user_id = ?').get(teamId, req.user.id)
  if (!actor || (actor.role !== 'captain' && actor.role !== 'co_leader')) return res.status(403).json({ error: 'forbidden' })
  const code = makeInviteCode()
  db.prepare('UPDATE ctf_teams SET invite_code = ? WHERE id = ?').run(code, teamId)
  res.json({ inviteCode: code })
})

r.post('/teams/:id/members/:userId/role', (req, res) => {
  const teamId = Number(req.params.id)
  const targetId = Number(req.params.userId)
  const role = req.body?.role
  if (!Number.isInteger(teamId) || !Number.isInteger(targetId) || (role !== 'co_leader' && role !== 'member')) {
    return res.status(400).json({ error: 'validation' })
  }
  const actor = db.prepare('SELECT role FROM ctf_team_members WHERE team_id = ? AND user_id = ?').get(teamId, req.user.id)
  if (!actor || actor.role !== 'captain') return res.status(403).json({ error: 'forbidden' })
  if (targetId === req.user.id) return res.status(400).json({ error: 'validation' })
  const updated = db.prepare('UPDATE ctf_team_members SET role = ? WHERE team_id = ? AND user_id = ?').run(role, teamId, targetId)
  if (!updated.changes) return res.status(404).json({ error: 'not_found' })
  const solveMap = buildSolveMap()
  res.json({ team: teamDetails(teamId, req.user.id, solveMap) })
})

r.delete('/teams/:id/members/:userId', (req, res) => {
  const teamId = Number(req.params.id)
  const targetId = Number(req.params.userId)
  const actor = db.prepare('SELECT role FROM ctf_team_members WHERE team_id = ? AND user_id = ?').get(teamId, req.user.id)
  if (!actor || (actor.role !== 'captain' && actor.role !== 'co_leader')) return res.status(403).json({ error: 'forbidden' })
  const target = db.prepare('SELECT role FROM ctf_team_members WHERE team_id = ? AND user_id = ?').get(teamId, targetId)
  if (!target) return res.status(404).json({ error: 'not_found' })
  if (target.role === 'captain' || (actor.role === 'co_leader' && target.role !== 'member')) {
    return res.status(403).json({ error: 'forbidden' })
  }
  db.prepare('DELETE FROM ctf_team_members WHERE team_id = ? AND user_id = ?').run(teamId, targetId)
  const solveMap = buildSolveMap()
  res.json({ team: teamDetails(teamId, req.user.id, solveMap) })
})

r.post('/teams/:id/leave', (req, res) => {
  const teamId = Number(req.params.id)
  const member = db.prepare('SELECT role FROM ctf_team_members WHERE team_id = ? AND user_id = ?').get(teamId, req.user.id)
  if (!member) return res.status(404).json({ error: 'not_found' })
  transaction(() => {
    db.prepare('DELETE FROM ctf_team_members WHERE team_id = ? AND user_id = ?').run(teamId, req.user.id)
    if (member.role === 'captain') {
      const next = db
        .prepare(
          `SELECT user_id FROM ctf_team_members WHERE team_id = ?
           ORDER BY CASE role WHEN 'co_leader' THEN 0 ELSE 1 END, joined_at ASC LIMIT 1`,
        )
        .get(teamId)
      if (next) {
        db.prepare("UPDATE ctf_team_members SET role = 'captain' WHERE team_id = ? AND user_id = ?").run(teamId, next.user_id)
        db.prepare('UPDATE ctf_teams SET captain_id = ? WHERE id = ?').run(next.user_id, teamId)
      } else {
        db.prepare('DELETE FROM ctf_teams WHERE id = ?').run(teamId)
      }
    }
  })
  res.json({ ok: true })
})

r.delete('/teams/:id', (req, res) => {
  const teamId = Number(req.params.id)
  const member = db.prepare('SELECT role FROM ctf_team_members WHERE team_id = ? AND user_id = ?').get(teamId, req.user.id)
  if (!member || member.role !== 'captain') return res.status(403).json({ error: 'forbidden' })
  db.prepare('DELETE FROM ctf_teams WHERE id = ?').run(teamId)
  res.json({ ok: true })
})

// ---------- Community CTF Hub ----------
function parseSafeArtifact(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const kind = ['text', 'code', 'table', 'url'].includes(raw.kind) ? raw.kind : 'text'
  const label = cleanText(raw.label || 'artifact.txt', 80)
  if (kind === 'table') {
    if (!Array.isArray(raw.rows) || raw.rows.length === 0) return null
    const rows = raw.rows
      .slice(0, 20)
      .map((pair) => (Array.isArray(pair) ? [cleanText(pair[0], 60), cleanText(pair[1], 400)] : null))
      .filter((pair) => pair && pair[0] && pair[1])
    if (!rows.length) return null
    return { kind: 'table', label, rows }
  }
  if (kind === 'url') {
    const url = cleanText(raw.url, 300)
    try {
      const parsed = new URL(url)
      if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || parsed.username || parsed.password) return null
    } catch {
      return null
    }
    const note = cleanText(raw.content, 1000)
    return { kind: 'url', label, url, content: note }
  }
  const content = cleanText(raw.content ?? raw.text, 4000)
  if (!content) return null
  return { kind, label, content }
}

function parseSafeHints(raw, basePoints) {
  if (!Array.isArray(raw)) return []
  const maxCost = Math.floor(basePoints * 0.25)
  return raw
    .slice(0, 3)
    .map((item) => {
      const text = typeof item === 'string' ? cleanText(item, 400) : cleanText(item?.text, 400)
      const cost = typeof item === 'object' && item ? Math.max(0, Math.min(maxCost, Math.trunc(Number(item.cost) || 0))) : 0
      return text ? { text, cost } : null
    })
    .filter(Boolean)
}

function formatCommunityRow(row, viewer, solvedSet, feedbackByChallenge, solveCounts) {
  const solved = solvedSet.has(`community:${row.id}`)
  const isOwner = row.author_id === viewer.id
  const isAdmin = viewer.role === 'admin'
  const fb = feedbackByChallenge.get(row.id) ?? { upvotes: 0, downvotes: 0, reports: 0, myVote: 0, myReported: false }
  let hints = []
  let artifact = { kind: 'text', label: 'note.txt', content: '' }
  try {
    hints = JSON.parse(row.hints_json)
  } catch {
    hints = []
  }
  try {
    artifact = JSON.parse(row.artifact_json)
  } catch {
    artifact = { kind: 'text', label: 'note.txt', content: '' }
  }
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    difficulty: row.difficulty,
    points: row.points,
    description: row.description,
    hints,
    artifact,
    status: row.status,
    authorName: row.author_name,
    isOwner,
    createdAt: row.created_at,
    solved,
    solveCount: solveCounts.get(`community:${row.id}`) ?? 0,
    upvotes: fb.upvotes,
    downvotes: fb.downvotes,
    reports: fb.reports,
    myVote: fb.myVote,
    myReported: fb.myReported,
    // Writeup is strictly hidden until solved (or for author/admin).
    authorWriteup: solved || isOwner || isAdmin ? row.author_writeup : null,
  }
}

r.get('/community', (req, res) => {
  const isAdmin = req.user.role === 'admin'
  const rows = db
    .prepare(
      `SELECT c.*, u.display_name AS author_name
       FROM ctf_community_challenges c JOIN users u ON u.id = c.author_id
       ORDER BY CASE c.status WHEN 'verified' THEN 0 WHEN 'unverified' THEN 1 ELSE 2 END, c.created_at DESC`,
    )
    .all()
  const solvedSet = new Set(
    db
      .prepare("SELECT challenge_key FROM ctf_solves WHERE user_id = ? AND challenge_key LIKE 'community:%'")
      .all(req.user.id)
      .map((s) => s.challenge_key),
  )
  const solveCounts = new Map(
    db
      .prepare("SELECT challenge_key, COUNT(*) AS n FROM ctf_solves WHERE challenge_key LIKE 'community:%' GROUP BY challenge_key")
      .all()
      .map((s) => [s.challenge_key, s.n]),
  )
  const feedbackByChallenge = new Map()
  for (const fb of db.prepare('SELECT challenge_id, user_id, vote, reported FROM ctf_community_feedback').all()) {
    let agg = feedbackByChallenge.get(fb.challenge_id)
    if (!agg) {
      agg = { upvotes: 0, downvotes: 0, reports: 0, myVote: 0, myReported: false }
      feedbackByChallenge.set(fb.challenge_id, agg)
    }
    if (fb.vote === 1) agg.upvotes += 1
    if (fb.vote === -1) agg.downvotes += 1
    if (fb.reported === 1) agg.reports += 1
    if (fb.user_id === req.user.id) {
      agg.myVote = fb.vote
      agg.myReported = fb.reported === 1
    }
  }
  const challenges = rows
    .filter((row) => row.status !== 'under_review' || isAdmin || row.author_id === req.user.id)
    .map((row) => formatCommunityRow(row, req.user, solvedSet, feedbackByChallenge, solveCounts))
  res.json({ challenges })
})

r.post('/community', async (req, res, next) => {
  try {
    const rl = checkWriteLimit(req.user.id, 'community_create', 10)
    if (rl.limited) return res.status(429).json({ error: 'rate_limited', retryAfter: rl.retryAfter })
    if (req.user.role !== 'admin') {
      const authored = db.prepare('SELECT COUNT(*) AS n FROM ctf_community_challenges WHERE author_id = ?').get(req.user.id).n
      if (authored >= MAX_CHALLENGES_PER_USER) return res.status(429).json({ error: 'rate_limited' })
    }
    const body = req.body ?? {}
    const title = cleanText(body.title, 80)
    const category = String(body.category ?? '').trim()
    const difficulty = String(body.difficulty ?? '').trim()
    const description = cleanText(body.description, 4000)
    const flag = cleanText(body.flag, 120)
    const dryRunFlag = cleanText(body.dryRunFlag, 120)
    const authorWriteup = cleanText(body.authorWriteup, 4000)

    if (title.length < 3) return res.status(400).json({ error: 'title_invalid' })
    if (!VALID_CATEGORIES.has(category)) return res.status(400).json({ error: 'category_invalid' })
    if (!VALID_DIFFICULTIES.has(difficulty)) return res.status(400).json({ error: 'difficulty_invalid' })
    if (description.length < 15) return res.status(400).json({ error: 'description_short' })
    if (!FLAG_RE.test(flag)) return res.status(400).json({ error: 'flag_format_invalid' })
    // Mandatory Proof-of-Solve Gate: dry-run flag must match and writeup must be provided.
    if (dryRunFlag.toLowerCase() !== flag.toLowerCase()) return res.status(400).json({ error: 'dry_run_mismatch' })
    if (authorWriteup.length < 20) return res.status(400).json({ error: 'writeup_required' })

    const points = CTF_TIER_POINTS[difficulty]
    const artifact = parseSafeArtifact(body.artifact)
    if (!artifact) return res.status(400).json({ error: 'artifact_invalid' })
    const hints = parseSafeHints(body.hints, points)

    // Salted scrypt hash of lowercased flag (plaintext is discarded immediately).
    const flagHash = await hashPassword(flag.toLowerCase())
    const now = Date.now()
    let id
    try {
      const info = db
        .prepare(
          `INSERT INTO ctf_community_challenges
           (author_id, title, category, difficulty, points, description, hints_json, artifact_json, flag_hash, author_writeup, status, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'unverified', ?, ?)`,
        )
        .run(req.user.id, title, category, difficulty, points, description, JSON.stringify(hints), JSON.stringify(artifact), flagHash, authorWriteup, now, now)
      id = Number(info.lastInsertRowid)
    } catch (error) {
      if (isConstraintError(error)) return res.status(409).json({ error: 'title_taken' })
      throw error
    }
    const row = db
      .prepare('SELECT c.*, u.display_name AS author_name FROM ctf_community_challenges c JOIN users u ON u.id = c.author_id WHERE c.id = ?')
      .get(id)
    res.status(201).json({
      challenge: formatCommunityRow(row, req.user, new Set(), new Map(), new Map()),
    })
  } catch (error) {
    next(error)
  }
})

r.post('/community/:id/submit', async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'validation' })
    const row = db.prepare('SELECT * FROM ctf_community_challenges WHERE id = ?').get(id)
    if (!row) return res.status(404).json({ error: 'not_found' })
    if (row.status === 'under_review' && req.user.role !== 'admin') return res.status(403).json({ error: 'under_review' })

    const guess = cleanText(req.body?.flag, 120)
    if (!guess) return res.status(400).json({ error: 'validation' })

    const rate = checkRateLimit(req.user.id, `community:${id}`)
    if (rate.limited) return res.status(429).json({ error: 'rate_limited', retryAfter: rate.retryAfter })

    const ok = await verifyPassword(guess.toLowerCase(), row.flag_hash)
    if (!ok) {
      return res.json({ correct: false, formatOk: FLAG_RE.test(guess) })
    }

    let hints = []
    try {
      hints = JSON.parse(row.hints_json)
    } catch {
      hints = []
    }
    const hintsUsed = Math.max(0, Math.min(hints.length, Math.trunc(Number(req.body?.hintsUsed) || 0)))
    const penalty = hints.slice(0, hintsUsed).reduce((sum, h) => sum + (Number(h?.cost) || 0), 0)
    const pointsAwarded = Math.max(Math.floor(row.points * 0.5), row.points - penalty)
    const key = `community:${id}`
    const already = db.prepare('SELECT points FROM ctf_solves WHERE user_id = ? AND challenge_key = ?').get(req.user.id, key)
    if (!already) {
      db.prepare('INSERT INTO ctf_solves (user_id, challenge_key, points, hints_used, solved_at) VALUES (?, ?, ?, ?, ?)').run(
        req.user.id,
        key,
        pointsAwarded,
        hintsUsed,
        Date.now(),
      )
    }
    res.json({
      correct: true,
      alreadySolved: Boolean(already),
      pointsAwarded: already ? already.points : pointsAwarded,
      authorWriteup: row.author_writeup,
    })
  } catch (error) {
    next(error)
  }
})

r.post('/community/:id/feedback', (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'validation' })
  const row = db.prepare('SELECT id, author_id, status FROM ctf_community_challenges WHERE id = ?').get(id)
  if (!row) return res.status(404).json({ error: 'not_found' })

  const hasVote = req.body?.vote !== undefined
  const hasReport = req.body?.reported !== undefined
  if (!hasVote && !hasReport) return res.status(400).json({ error: 'validation' })

  const existing = db.prepare('SELECT vote, reported, report_reason FROM ctf_community_feedback WHERE challenge_id = ? AND user_id = ?').get(id, req.user.id)
  let vote = existing?.vote ?? 0
  let reported = existing?.reported ?? 0
  let reason = existing?.report_reason ?? ''

  if (hasVote) {
    const v = Number(req.body.vote)
    if (![-1, 0, 1].includes(v)) return res.status(400).json({ error: 'validation' })
    const solved = db.prepare('SELECT 1 FROM ctf_solves WHERE user_id = ? AND challenge_key = ?').get(req.user.id, `community:${id}`)
    if (!solved && req.user.role !== 'admin') return res.status(403).json({ error: 'solve_before_voting' })
    vote = v
  }
  if (hasReport) {
    reported = req.body.reported ? 1 : 0
    reason = cleanText(req.body.reason, 240)
  }

  const now = Date.now()
  let nextStatus = row.status
  transaction(() => {
    db.prepare(
      `INSERT INTO ctf_community_feedback (challenge_id, user_id, vote, reported, report_reason, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(challenge_id, user_id) DO UPDATE SET vote = excluded.vote, reported = excluded.reported, report_reason = excluded.report_reason, updated_at = excluded.updated_at`,
    ).run(id, req.user.id, vote, reported, reason, now)

    const stats = db
      .prepare(
        `SELECT
           COALESCE(SUM(CASE WHEN vote = 1 THEN 1 ELSE 0 END), 0) AS upvotes,
           COALESCE(SUM(CASE WHEN vote = -1 THEN 1 ELSE 0 END), 0) AS downvotes,
           COALESCE(SUM(reported), 0) AS reports
         FROM ctf_community_feedback WHERE challenge_id = ?`,
      )
      .get(id)

    if (stats.reports >= QUARANTINE_REPORTS && row.status !== 'under_review') {
      nextStatus = 'under_review'
      db.prepare("UPDATE ctf_community_challenges SET status = 'under_review', updated_at = ? WHERE id = ?").run(now, id)
    } else if (row.status === 'unverified' && stats.upvotes - stats.downvotes >= VERIFY_NET_VOTES && stats.reports < 2) {
      nextStatus = 'verified'
      db.prepare("UPDATE ctf_community_challenges SET status = 'verified', updated_at = ? WHERE id = ?").run(now, id)
    }
  })

  const stats = db
    .prepare(
      `SELECT
         COALESCE(SUM(CASE WHEN vote = 1 THEN 1 ELSE 0 END), 0) AS upvotes,
         COALESCE(SUM(CASE WHEN vote = -1 THEN 1 ELSE 0 END), 0) AS downvotes,
         COALESCE(SUM(reported), 0) AS reports
       FROM ctf_community_feedback WHERE challenge_id = ?`,
    )
    .get(id)
  res.json({ status: nextStatus, upvotes: stats.upvotes, downvotes: stats.downvotes, reports: stats.reports, myVote: vote, myReported: reported === 1 })
})

r.post('/community/:id/status', (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'not_admin' })
  const id = Number(req.params.id)
  const status = String(req.body?.status ?? '')
  if (!Number.isInteger(id) || !VALID_STATUSES.has(status)) return res.status(400).json({ error: 'validation' })
  const info = db.prepare('UPDATE ctf_community_challenges SET status = ?, updated_at = ? WHERE id = ?').run(status, Date.now(), id)
  if (!info.changes) return res.status(404).json({ error: 'not_found' })
  res.json({ ok: true, status })
})

r.delete('/community/:id', (req, res) => {
  const id = Number(req.params.id)
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'validation' })
  const row = db.prepare('SELECT author_id FROM ctf_community_challenges WHERE id = ?').get(id)
  if (!row) return res.status(404).json({ error: 'not_found' })
  if (row.author_id !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'forbidden' })
  transaction(() => {
    db.prepare('DELETE FROM ctf_community_challenges WHERE id = ?').run(id)
    db.prepare('DELETE FROM ctf_solves WHERE challenge_key = ?').run(`community:${id}`)
  })
  res.json({ ok: true })
})

export default r
