// Saves a finished duel run, so it can later be raced as a "ghost" or shared by link.
import { randomBytes } from 'node:crypto'
import { db } from '../db.js'

const KEEP = 2000 // only the newest runs are kept

export function saveRun(userId, seed, choices, result) {
  const id = randomBytes(9).toString('base64url')
  db.prepare('INSERT INTO duel_runs (id, user_id, seed, choices, score, total_ms, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    id,
    userId,
    seed,
    JSON.stringify(choices.map(({ phish, ms }) => ({ phish, ms }))),
    result.score,
    result.totalMs,
    Date.now(),
  )
  db.prepare(`DELETE FROM duel_runs WHERE id IN (SELECT id FROM duel_runs ORDER BY created_at DESC LIMIT -1 OFFSET ${KEEP})`).run()
  return id
}
