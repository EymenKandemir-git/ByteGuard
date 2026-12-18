// Opens the database file (and creates it the first time).
// node:sqlite is built into Node.js, so nothing has to be compiled on install.
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'

const serverDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
// DB_FILE is read relative to the server folder, wherever the server is started from.
const file = process.env.DB_FILE === ':memory:' ? ':memory:' : resolve(serverDir, process.env.DB_FILE ?? 'data/byteguard.db')
if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })

export const db = new DatabaseSync(file)
db.exec('PRAGMA busy_timeout = 5000')

// Columns added after the first version: added to older database files too.
const NEW_COLUMNS = [
  ['users', 'role', "TEXT NOT NULL DEFAULT 'learner'"], // 'learner' or 'admin'
  ['users', 'recovery_hash', 'TEXT'], // scrypt hash of the account's recovery code
]

export function migrate() {
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))
  for (const [table, column, type] of NEW_COLUMNS) {
    const has = db.prepare(`PRAGMA table_info(${table})`).all().some((c) => c.name === column)
    if (!has) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`)
  }
}

// Runs fn() as one transaction: either every change is saved, or none is.
export function transaction(fn) {
  db.exec('BEGIN IMMEDIATE')
  try {
    const result = fn()
    db.exec('COMMIT')
    return result
  } catch (error) {
    try {
      db.exec('ROLLBACK')
    } catch {
      // Ignore rollback failure so the original error is preserved.
    }
    throw error
  }
}

// True when an error means "this row breaks a UNIQUE or other rule".
export const isConstraintError = (error) => (Number(error?.errcode) & 0xff) === 19 || /constraint/i.test(String(error?.message))
