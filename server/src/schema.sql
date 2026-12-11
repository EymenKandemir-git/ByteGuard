-- The ByteGuard database (SQLite, one file in server/data/).
-- Runs on every start; "IF NOT EXISTS" means nothing changes when the tables are already there.
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

-- One row per account.
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  display_name  TEXT NOT NULL,
  password_hash TEXT NOT NULL,             -- scrypt, never the password itself
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Logged-in browsers. The id is a fingerprint (SHA-256) of the secret in the
-- cookie, so someone who reads this file still cannot log in as anyone.
CREATE TABLE IF NOT EXISTS sessions (
  id         TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,             -- milliseconds since 1970
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  user_agent TEXT
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);

-- Learning progress. "data" holds the whole progress object of the website
-- (it is the real copy); the other columns are a summary that is easy to search.
CREATE TABLE IF NOT EXISTS learn_progress (
  user_id         INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  xp              INTEGER NOT NULL DEFAULT 0,
  gems            INTEGER NOT NULL DEFAULT 0,
  streak          INTEGER NOT NULL DEFAULT 0,
  best_streak     INTEGER NOT NULL DEFAULT 0,
  last_active_day TEXT,
  data            TEXT NOT NULL,
  version         INTEGER NOT NULL DEFAULT 0, -- +1 on every save
  updated_at      INTEGER NOT NULL
);

-- Finished steps ("accounts/reuse"), copied from data.completed on every save.
CREATE TABLE IF NOT EXISTS completed_steps (
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  step_key     TEXT NOT NULL,
  completed_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, step_key)
);

-- What Byte is wearing.
CREATE TABLE IF NOT EXISTS byte_profile (
  user_id    INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  color      TEXT NOT NULL DEFAULT 'teal',
  accessory  TEXT NOT NULL DEFAULT 'none',
  updated_at INTEGER NOT NULL
);

-- Colours and accessories bought in the shop.
CREATE TABLE IF NOT EXISTS byte_unlocks (
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_id     TEXT NOT NULL,
  kind        TEXT NOT NULL CHECK (kind IN ('color', 'accessory')),
  unlocked_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, item_id)
);

-- Gems earned from quests per day (the server's check against edited gems).
CREATE TABLE IF NOT EXISTS gem_ledger (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day     TEXT NOT NULL,                  -- 'YYYY-MM-DD' (server time)
  earned  INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);

-- XP from replays and practice counted per day (lib/xp.js caps it).
-- First-time XP is checked against completed_steps instead.
CREATE TABLE IF NOT EXISTS xp_ledger (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day     TEXT NOT NULL,                  -- 'YYYY-MM-DD' (server time)
  earned  INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);

-- Site-wide settings made in the admin panel (key 'admin' = the whole admin config as JSON).
CREATE TABLE IF NOT EXISTS site_settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

-- "Forgot password" links sent by e-mail. Only a SHA-256 fingerprint of the
-- link's secret is stored; each link works once, for 30 minutes.
CREATE TABLE IF NOT EXISTS password_resets (
  token_hash TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,
  used_at    INTEGER
);

-- Ghost duels: each finished "Phish or Legit?" duel, so others can race it.
-- id is a random text (used in "challenge a friend" links).
CREATE TABLE IF NOT EXISTS duel_runs (
  id         TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  seed       INTEGER NOT NULL,
  choices    TEXT NOT NULL,                -- JSON [{ phish, ms }]
  score      INTEGER NOT NULL,
  total_ms   INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS duel_runs_recent ON duel_runs (created_at);

-- The daily Zero-Day crisis: one result per learner per day.
CREATE TABLE IF NOT EXISTS crisis_results (
  user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day       TEXT NOT NULL,
  crisis_id TEXT NOT NULL,
  score     INTEGER NOT NULL,
  PRIMARY KEY (user_id, day)
);

-- Red Team vs Blue Team: which team each learner is on, per week (Monday's date).
CREATE TABLE IF NOT EXISTS team_members (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  week    TEXT NOT NULL,
  team    TEXT NOT NULL CHECK (team IN ('red', 'blue')),
  PRIMARY KEY (user_id, week)
);

-- Weekly leagues: every week a learner is in one tier (0 = Bronze ... 4 = Diamond)
-- and one group of up to 30 learners of that tier. The XP itself is read from
-- the saved progress history, like Red vs Blue.
CREATE TABLE IF NOT EXISTS league_members (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  week    TEXT NOT NULL,
  tier    INTEGER NOT NULL,
  grp     INTEGER NOT NULL,
  PRIMARY KEY (user_id, week)
);
CREATE INDEX IF NOT EXISTS league_members_group ON league_members (week, tier, grp);
