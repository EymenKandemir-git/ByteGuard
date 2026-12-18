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
CREATE INDEX IF NOT EXISTS sessions_expires ON sessions(expires_at);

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
CREATE INDEX IF NOT EXISTS password_resets_user ON password_resets(user_id);
CREATE INDEX IF NOT EXISTS password_resets_expires ON password_resets(expires_at);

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
CREATE INDEX IF NOT EXISTS crisis_results_day ON crisis_results(day);

-- Red Team vs Blue Team: which team each learner is on, per week (Monday's date).
CREATE TABLE IF NOT EXISTS team_members (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  week    TEXT NOT NULL,
  team    TEXT NOT NULL CHECK (team IN ('red', 'blue')),
  PRIMARY KEY (user_id, week)
);
CREATE INDEX IF NOT EXISTS team_members_week ON team_members(week);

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

-- CTF Teams (max 10 members enforced atomically by the server).
CREATE TABLE IF NOT EXISTS ctf_teams (
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE COLLATE NOCASE,
  tag         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  emblem      TEXT NOT NULL DEFAULT 'shield',
  bio         TEXT NOT NULL DEFAULT '',
  invite_code TEXT NOT NULL UNIQUE,
  captain_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS ctf_team_members (
  team_id   INTEGER NOT NULL REFERENCES ctf_teams(id) ON DELETE CASCADE,
  user_id   INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  role      TEXT NOT NULL CHECK (role IN ('captain', 'co_leader', 'member')),
  joined_at INTEGER NOT NULL,
  PRIMARY KEY (team_id, user_id)
);
CREATE INDEX IF NOT EXISTS ctf_team_members_team ON ctf_team_members(team_id);

CREATE TABLE IF NOT EXISTS ctf_team_requests (
  id         INTEGER PRIMARY KEY,
  team_id    INTEGER NOT NULL REFERENCES ctf_teams(id) ON DELETE CASCADE,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message    TEXT NOT NULL DEFAULT '',
  status     TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at INTEGER NOT NULL,
  UNIQUE (team_id, user_id)
);
CREATE INDEX IF NOT EXISTS ctf_team_requests_team ON ctf_team_requests(team_id, status);

-- Community CTF Hub challenges. Plaintext flags are NEVER stored: only salted scrypt hashes.
CREATE TABLE IF NOT EXISTS ctf_community_challenges (
  id             INTEGER PRIMARY KEY,
  author_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title          TEXT NOT NULL UNIQUE COLLATE NOCASE,
  category       TEXT NOT NULL CHECK (category IN ('web', 'crypto', 'reversing', 'forensics', 'osint', 'misc')),
  difficulty     TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard', 'very_hard')),
  points         INTEGER NOT NULL,
  description    TEXT NOT NULL,
  hints_json     TEXT NOT NULL DEFAULT '[]',
  artifact_json  TEXT NOT NULL,
  flag_hash      TEXT NOT NULL,
  author_writeup TEXT NOT NULL,
  status         TEXT NOT NULL DEFAULT 'unverified' CHECK (status IN ('unverified', 'verified', 'under_review')),
  created_at     INTEGER NOT NULL,
  updated_at     INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS ctf_community_status ON ctf_community_challenges(status, created_at DESC);

-- Unified CTF solve ledger for deduplicated Team Leaderboard scoring (official + community).
CREATE TABLE IF NOT EXISTS ctf_solves (
  user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenge_key TEXT NOT NULL,
  points        INTEGER NOT NULL,
  hints_used    INTEGER NOT NULL DEFAULT 0,
  solved_at     INTEGER NOT NULL,
  PRIMARY KEY (user_id, challenge_key)
);
CREATE INDEX IF NOT EXISTS ctf_solves_key ON ctf_solves(challenge_key);

-- Community challenge votes and broken-challenge reports.
CREATE TABLE IF NOT EXISTS ctf_community_feedback (
  challenge_id  INTEGER NOT NULL REFERENCES ctf_community_challenges(id) ON DELETE CASCADE,
  user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vote          INTEGER NOT NULL DEFAULT 0 CHECK (vote IN (-1, 0, 1)),
  reported      INTEGER NOT NULL DEFAULT 0 CHECK (reported IN (0, 1)),
  report_reason TEXT NOT NULL DEFAULT '',
  updated_at    INTEGER NOT NULL,
  PRIMARY KEY (challenge_id, user_id)
);
CREATE INDEX IF NOT EXISTS ctf_feedback_challenge ON ctf_community_feedback(challenge_id);
