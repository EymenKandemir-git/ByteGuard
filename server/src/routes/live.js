// Live 1v1 duels: two learners who are online at the same time race through the
// same 8 "Phish or Legit?" messages.
//
// How it works:
// - The page keeps one "event stream" open (GET /api/live/events, Server-Sent Events).
//   Each time something changes, the server sends the learner the whole current state.
// - Everything the learner does (find an opponent, make a room, answer) is a normal POST.
// - The SERVER measures when each answer arrives, so a changed browser cannot claim
//   to be faster. Scores use the same shared file as the website (shared/duel.js).
// - Random opponents stay nameless; a friend who joins a room by link sees the name.
// - Everything is kept in memory: restarting the server ends the duels in progress.
import { randomBytes, randomInt } from 'node:crypto'
import { Router } from 'express'
import { MESSAGES } from '../../../app/src/data/phishOrLegit.js'
import { DUEL_SIZE, compareRuns, duelDeck, newSeed, scoreDuel } from '../../../app/src/shared/duel.js'
import { saveRun } from '../lib/duelRuns.js'
import { requireUser } from '../middleware/auth.js'

const COUNTDOWN_MS = Number(process.env.LIVE_COUNTDOWN_MS ?? 3000) // "3, 2, 1" before the first message
const LIMIT_MS = 2 * 60_000 // a duel ends after 2 minutes, finished or not
const GRACE_MS = Number(process.env.LIVE_GRACE_MS ?? 15_000) // time to come back after the connection drops
const KEEP_MS = 5 * 60_000 // a finished duel stays visible this long
const MIN_GAP_MS = 300 // answers closer together than this are refused (nobody reads that fast)
const MAX_STREAMS_PER_USER = 5
const MAX_TOTAL_STREAMS = 500
const CODE_LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' // no 0/O or 1/I/L, which look alike

const players = new Map() // userId -> { name, status: 'queue' | 'room' | 'match', since, code, matchId }
const streams = new Map() // userId -> the open event streams (a learner may have two tabs open)
const rooms = new Map() // room code -> userId of the learner waiting in it
const matches = new Map() // match id -> match
const graceTimers = new Map() // userId -> reconnect forfeit timeout
let totalStreams = 0
let waiting = null // the learner waiting for a random opponent

// ---------- What each learner sees ----------
function snapshot(userId) {
  const base = { serverNow: Date.now(), online: streams.size }
  const p = players.get(userId)
  if (!p) return { ...base, status: 'idle' }
  if (p.status === 'queue') return { ...base, status: 'queue', since: p.since }
  if (p.status === 'room') return { ...base, status: 'room', code: p.code }
  const m = matches.get(p.matchId)
  if (!m) return { ...base, status: 'idle' }
  const other = m.players.find((id) => id !== userId)
  return {
    ...base,
    status: 'match',
    match: {
      id: m.id,
      seed: m.seed,
      startAt: m.startAt,
      endsAt: m.endsAt,
      friend: m.friend,
      opponent: m.friend ? m.names[other] : null,
      myChoices: m.answers[userId].map((c) => c.phish), // lets a reloaded page carry on
      theirs: m.answers[other].length,
      done: m.done,
      result: m.done
        ? {
            outcome: m.winner === null ? 0 : m.winner === userId ? 1 : -1,
            reason: m.reason,
            me: m.results[userId],
            them: m.results[other],
          }
        : null,
    },
  }
}

function push(userId) {
  const open = streams.get(userId)
  if (!open) return
  const data = `data: ${JSON.stringify(snapshot(userId))}\n\n`
  for (const res of open) {
    if (!res.writableEnded && !res.destroyed) res.write(data)
  }
}

// ---------- Starting and ending a duel ----------
function startMatch(a, aName, b, bName, friend) {
  const now = Date.now()
  const m = {
    id: randomBytes(9).toString('base64url'),
    seed: newSeed(),
    friend,
    players: [a, b],
    names: { [a]: aName, [b]: bName },
    answers: { [a]: [], [b]: [] },
    startAt: now + COUNTDOWN_MS,
    endsAt: now + COUNTDOWN_MS + LIMIT_MS,
    done: false,
    results: {},
    winner: null,
    reason: null,
  }
  m.timer = setTimeout(() => finish(m, 'timeout'), m.endsAt - now + 50)
  m.timer.unref()
  matches.set(m.id, m)
  for (const id of [a, b]) {
    const old = players.get(id)
    if (old?.status === 'room') rooms.delete(old.code)
    if (waiting === id) waiting = null
    players.set(id, { name: m.names[id], status: 'match', matchId: m.id })
    push(id)
  }
}

// A run's score. An unfinished run (time ran out, or a player left) counts the
// answers given so far, and its time is the whole time limit.
function runOf(m, id) {
  const choices = m.answers[id]
  const full = choices.length === DUEL_SIZE ? scoreDuel(m.seed, choices) : null
  if (full) return { ...full, complete: true }
  const deck = duelDeck(m.seed)
  const score = choices.filter((c, i) => MESSAGES[deck[i]].phish === c.phish).length
  return { score, totalMs: LIMIT_MS, complete: false }
}

// reason: 'finished' (both answered everything), 'timeout' or 'forfeit' (loser left).
function finish(m, reason, loser = null) {
  if (m.done) return
  m.done = true
  m.reason = reason
  clearTimeout(m.timer)
  const runs = Object.fromEntries(m.players.map((id) => [id, runOf(m, id)]))
  for (const id of m.players) {
    m.results[id] = { score: runs[id].score, totalMs: runs[id].totalMs }
    // Finished runs become ghosts for the ghost duels.
    if (runs[id].complete) saveRun(id, m.seed, m.answers[id], runs[id])
  }
  if (reason === 'forfeit') m.winner = m.players.find((id) => id !== loser)
  else {
    const [a, b] = m.players
    const order = compareRuns(runs[a], runs[b])
    m.winner = order > 0 ? a : order < 0 ? b : null
  }
  setTimeout(() => {
    matches.delete(m.id)
    for (const id of m.players) {
      if (players.get(id)?.matchId !== m.id) continue
      players.delete(id)
      push(id)
    }
  }, KEEP_MS).unref()
  for (const id of m.players) push(id)
}

// Leaves the queue, closes the room, or gives up the duel in progress.
function leaveCurrent(userId) {
  const p = players.get(userId)
  if (!p) return
  if (waiting === userId) waiting = null
  if (p.status === 'room') rooms.delete(p.code)
  if (p.status === 'match') {
    const m = matches.get(p.matchId)
    if (m && !m.done) finish(m, 'forfeit', userId)
  }
  players.delete(userId)
}

// In a duel that is not over yet?
function busy(userId) {
  const p = players.get(userId)
  return p?.status === 'match' && !matches.get(p.matchId)?.done
}

// The page was closed (or the connection dropped).
function gone(userId) {
  const p = players.get(userId)
  if (!p) return
  if (p.status === 'queue' || p.status === 'room') return leaveCurrent(userId)
  const m = matches.get(p.matchId)
  if (!m || m.done) return
  clearTimeout(graceTimers.get(userId))
  const timer = setTimeout(() => {
    graceTimers.delete(userId)
    if (!streams.has(userId) && !m.done) finish(m, 'forfeit', userId)
  }, GRACE_MS)
  timer.unref()
  graceTimers.set(userId, timer)
}

// ---------- Routes ----------
const r = Router()
r.use(requireUser)

r.get('/events', (req, res) => {
  const me = req.user.id
  if (totalStreams >= MAX_TOTAL_STREAMS || (streams.get(me)?.size ?? 0) >= MAX_STREAMS_PER_USER) {
    return res.status(429).json({ error: 'too_many_streams' })
  }
  clearTimeout(graceTimers.get(me))
  graceTimers.delete(me)
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' })
  res.flushHeaders()
  if (!streams.has(me)) streams.set(me, new Set())
  streams.get(me).add(res)
  totalStreams += 1
  push(me)
  // A small "still here" line every 20 seconds keeps the connection from being closed.
  const ping = setInterval(() => {
    if (!res.writableEnded && !res.destroyed) res.write(': ping\n\n')
  }, 20_000)
  req.on('close', () => {
    clearInterval(ping)
    const open = streams.get(me)
    if (open?.delete(res)) totalStreams = Math.max(0, totalStreams - 1)
    if (open?.size === 0) {
      streams.delete(me)
      gone(me)
    }
  })
})

r.get('/state', (req, res) => res.json(snapshot(req.user.id)))

// Find a random opponent: join the learner who is already waiting, or wait.
r.post('/queue', (req, res) => {
  const me = req.user.id
  if (busy(me)) return res.status(409).json({ error: 'busy' })
  leaveCurrent(me)
  const other = waiting
  if (other !== null && other !== me && players.get(other)?.status === 'queue' && streams.has(other)) {
    startMatch(other, players.get(other).name, me, req.user.displayName, false)
  } else {
    if (other !== null && other !== me && players.get(other)?.status === 'queue' && !streams.has(other)) {
      players.delete(other)
    }
    players.set(me, { name: req.user.displayName, status: 'queue', since: Date.now() })
    waiting = me
    push(me)
  }
  res.json(snapshot(me))
})

// Make a private room: a friend joins it with the code (or the link).
r.post('/rooms', (req, res) => {
  const me = req.user.id
  if (busy(me)) return res.status(409).json({ error: 'busy' })
  leaveCurrent(me)
  let code
  do code = Array.from({ length: 6 }, () => CODE_LETTERS[randomInt(CODE_LETTERS.length)]).join('')
  while (rooms.has(code))
  rooms.set(code, me)
  players.set(me, { name: req.user.displayName, status: 'room', code })
  push(me)
  res.status(201).json(snapshot(me))
})

r.post('/rooms/:code/join', (req, res) => {
  const me = req.user.id
  const code = String(req.params.code).toUpperCase()
  const host = rooms.get(code)
  if (host === undefined || players.get(host)?.status !== 'room') return res.status(404).json({ error: 'not_found' })
  if (host === me) return res.status(400).json({ error: 'own_room' })
  if (busy(me)) return res.status(409).json({ error: 'busy' })
  leaveCurrent(me)
  startMatch(host, players.get(host).name, me, req.user.displayName, true)
  res.json(snapshot(me))
})

r.post('/leave', (req, res) => {
  leaveCurrent(req.user.id)
  push(req.user.id)
  res.json(snapshot(req.user.id))
})

// One answer: { index: which message (0-7), phish: true/false }.
r.post('/answer', (req, res) => {
  const me = req.user.id
  const p = players.get(me)
  const m = p?.status === 'match' ? matches.get(p.matchId) : null
  if (!m) return res.status(404).json({ error: 'no_match' })
  if (m.done) return res.status(409).json({ error: 'finished' })
  const now = Date.now()
  if (now < m.startAt) return res.status(409).json({ error: 'not_started' })
  const { index, phish } = req.body ?? {}
  const list = m.answers[me]
  if (typeof phish !== 'boolean' || index !== list.length || list.length >= DUEL_SIZE) return res.status(409).json({ error: 'out_of_order' })
  const ms = now - m.startAt
  if (ms < (list.at(-1)?.ms ?? 0) + MIN_GAP_MS) return res.status(429).json({ error: 'too_fast' })
  list.push({ phish, ms })
  if (m.players.every((id) => m.answers[id].length === DUEL_SIZE)) finish(m, 'finished')
  else for (const id of m.players) push(id)
  res.json(snapshot(me))
})

export default r
