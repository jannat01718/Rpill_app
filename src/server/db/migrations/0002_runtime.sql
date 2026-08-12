BEGIN;

ALTER TABLE auth_challenges ADD COLUMN IF NOT EXISTS domain text;
ALTER TABLE auth_challenges ADD COLUMN IF NOT EXISTS uri text;
ALTER TABLE wallet_identities ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused'));

ALTER TABLE tokens ADD COLUMN IF NOT EXISTS avatar text NOT NULL DEFAULT '';
ALTER TABLE tokens ADD COLUMN IF NOT EXISTS tags text[] NOT NULL DEFAULT '{}';
ALTER TABLE tokens ADD COLUMN IF NOT EXISTS verified boolean NOT NULL DEFAULT false;
ALTER TABLE tokens ADD COLUMN IF NOT EXISTS risk text NOT NULL DEFAULT 'unassessed' CHECK (risk IN ('unassessed','low','medium','high','critical'));
ALTER TABLE token_launches ADD COLUMN IF NOT EXISTS review_status text NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending','approved','rejected'));
ALTER TABLE token_launches ADD COLUMN IF NOT EXISTS risk text NOT NULL DEFAULT 'unassessed' CHECK (risk IN ('unassessed','low','medium','high','critical'));
ALTER TABLE moderation_reports ADD COLUMN IF NOT EXISTS risk text NOT NULL DEFAULT 'unassessed' CHECK (risk IN ('unassessed','low','medium','high','critical'));

ALTER TABLE community_memberships ADD COLUMN IF NOT EXISTS last_seen_at timestamptz;

CREATE TABLE IF NOT EXISTS rate_limit_windows (
  rate_key text PRIMARY KEY,
  window_started_at timestamptz NOT NULL,
  request_count integer NOT NULL CHECK (request_count >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rate_limit_windows_updated_idx ON rate_limit_windows (updated_at);

CREATE TABLE IF NOT EXISTS worker_leases (
  lease_key text PRIMARY KEY,
  holder_id text NOT NULL,
  acquired_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  heartbeat_at timestamptz NOT NULL,
  CHECK (expires_at > acquired_at)
);
CREATE INDEX IF NOT EXISTS worker_leases_expiry_idx ON worker_leases (expires_at);

CREATE TABLE IF NOT EXISTS outbox_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic text NOT NULL,
  aggregate_key text NOT NULL,
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  last_error text
);
CREATE INDEX IF NOT EXISTS outbox_unpublished_idx ON outbox_events (created_at) WHERE published_at IS NULL;

CREATE TABLE IF NOT EXISTS wallet_token_balances (
  wallet_identity_id uuid NOT NULL REFERENCES wallet_identities(id) ON DELETE CASCADE,
  token_id uuid NOT NULL REFERENCES tokens(id) ON DELETE CASCADE,
  balance_raw numeric(78,0) NOT NULL DEFAULT 0 CHECK (balance_raw >= 0),
  last_block_number numeric(78,0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (wallet_identity_id, token_id)
);
CREATE INDEX IF NOT EXISTS wallet_token_balances_token_idx ON wallet_token_balances (token_id, balance_raw DESC);

CREATE TABLE IF NOT EXISTS creator_vesting_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_id uuid NOT NULL REFERENCES tokens(id) ON DELETE CASCADE,
  wallet_identity_id uuid NOT NULL REFERENCES wallet_identities(id) ON DELETE CASCADE,
  total_amount_raw numeric(78,0) NOT NULL CHECK (total_amount_raw >= 0),
  immediate_unlock_bps integer NOT NULL DEFAULT 2000 CHECK (immediate_unlock_bps BETWEEN 0 AND 10000),
  vesting_start timestamptz NOT NULL,
  vesting_end timestamptz NOT NULL,
  released_raw numeric(78,0) NOT NULL DEFAULT 0 CHECK (released_raw >= 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (token_id, wallet_identity_id),
  CHECK (vesting_end > vesting_start),
  CHECK (released_raw <= total_amount_raw)
);

CREATE TABLE IF NOT EXISTS referral_codes (
  wallet_identity_id uuid PRIMARY KEY REFERENCES wallet_identities(id) ON DELETE CASCADE,
  invite_code text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reward_seasons (
  id text PRIMARY KEY,
  season_number integer NOT NULL UNIQUE CHECK (season_number > 0),
  starts_at timestamptz NOT NULL,
  snapshot_at timestamptz NOT NULL,
  claim_opens_at timestamptz NOT NULL,
  pool_amount_raw numeric(78,0) NOT NULL CHECK (pool_amount_raw >= 0),
  status text NOT NULL CHECK (status IN ('scheduled','active','snapshot','claiming','closed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (snapshot_at > starts_at),
  CHECK (claim_opens_at >= snapshot_at)
);

INSERT INTO reward_seasons(id,season_number,starts_at,snapshot_at,claim_opens_at,pool_amount_raw,status)
VALUES('season-1',1,'2026-08-01T00:00:00Z','2026-11-30T23:59:59Z','2026-12-07T00:00:00Z',10000000000000000000000000,'active')
ON CONFLICT (id) DO NOTHING;

CREATE INDEX IF NOT EXISTS auth_sessions_active_token_idx
  ON auth_sessions (token_hash, expires_at)
  WHERE revoked_at IS NULL;
CREATE INDEX IF NOT EXISTS token_market_snapshots_latest_idx
  ON token_market_snapshots (token_id, captured_at DESC);
CREATE INDEX IF NOT EXISTS community_memberships_presence_idx
  ON community_memberships (room_id, last_seen_at DESC);

COMMIT;
