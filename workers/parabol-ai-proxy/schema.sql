-- Keep the previous table for an idempotent upgrade. Never reset an existing trial.
CREATE TABLE IF NOT EXISTS tutor_usage (
  account TEXT PRIMARY KEY,
  used_day TEXT,
  answers INTEGER NOT NULL DEFAULT 0,
  lease TEXT,
  busy_until INTEGER NOT NULL DEFAULT 0
);
-- One row per verified account. The two unique constraints limit referrals in both directions.
CREATE TABLE IF NOT EXISTS tutor_accounts (
  account TEXT PRIMARY KEY,
  invite_code TEXT NOT NULL UNIQUE,
  invited_by TEXT UNIQUE CHECK (invited_by IS NULL OR invited_by <> account),
  trial_used INTEGER NOT NULL DEFAULT 0 CHECK (trial_used BETWEEN 0 AND 5),
  used_day TEXT,
  answers INTEGER NOT NULL DEFAULT 0,
  lease TEXT,
  busy_until INTEGER NOT NULL DEFAULT 0
);
INSERT OR IGNORE INTO tutor_accounts(account, invite_code, trial_used, used_day, answers, lease, busy_until)
  SELECT account, lower(hex(randomblob(16))), (used_day IS NOT NULL), used_day, answers, lease, busy_until
  FROM tutor_usage;
-- Random pre-sign-in receipt. No IP, email or browsing history.
CREATE TABLE IF NOT EXISTS tutor_invite_visits (
  receipt TEXT PRIMARY KEY,
  sender TEXT NOT NULL,
  opened_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS tutor_visit_expiry ON tutor_invite_visits(opened_at);
CREATE TABLE IF NOT EXISTS daily_budget (
  day TEXT PRIMARY KEY,
  calls INTEGER NOT NULL
);
