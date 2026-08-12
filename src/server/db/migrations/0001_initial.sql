BEGIN;
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE wallet_identities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text NOT NULL CHECK (wallet_address ~ '^0x[0-9a-fA-F]{40}$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX wallet_identities_address_uq ON wallet_identities (lower(wallet_address));

CREATE TABLE auth_challenges (
  id uuid PRIMARY KEY,
  wallet_address text NOT NULL CHECK (wallet_address ~ '^0x[0-9a-fA-F]{40}$'),
  chain_id bigint NOT NULL,
  nonce text NOT NULL UNIQUE,
  message text NOT NULL,
  issued_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  CHECK (expires_at > issued_at)
);
CREATE INDEX auth_challenges_wallet_idx ON auth_challenges (lower(wallet_address), expires_at DESC);

CREATE TABLE auth_sessions (
  id uuid PRIMARY KEY,
  wallet_identity_id uuid NOT NULL REFERENCES wallet_identities(id) ON DELETE CASCADE,
  chain_id bigint NOT NULL,
  token_hash text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  user_agent_hash text,
  ip_hash text,
  CHECK (expires_at > created_at)
);
CREATE INDEX auth_sessions_wallet_idx ON auth_sessions (wallet_identity_id, expires_at DESC);

CREATE TABLE tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chain_id bigint NOT NULL,
  contract_address text NOT NULL CHECK (contract_address ~ '^0x[0-9a-fA-F]{40}$'),
  creator_wallet_id uuid REFERENCES wallet_identities(id),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 64),
  symbol text NOT NULL CHECK (char_length(symbol) BETWEEN 2 AND 12),
  description text NOT NULL DEFAULT '',
  decimals smallint NOT NULL DEFAULT 18 CHECK (decimals BETWEEN 0 AND 36),
  total_supply_raw numeric(78,0) NOT NULL CHECK (total_supply_raw >= 0),
  launch_mode text NOT NULL,
  status text NOT NULL CHECK (status IN ('new','live','graduating','migrating','dex','paused')),
  website_url text,
  x_url text,
  telegram_url text,
  artwork_object_key text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX tokens_chain_contract_uq ON tokens (chain_id, lower(contract_address));
CREATE UNIQUE INDEX tokens_chain_symbol_uq ON tokens (chain_id, upper(symbol));
CREATE INDEX tokens_status_created_idx ON tokens (status, created_at DESC);

CREATE TABLE token_launches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_id uuid REFERENCES tokens(id),
  creator_wallet_id uuid NOT NULL REFERENCES wallet_identities(id),
  chain_id bigint NOT NULL,
  requested_symbol text NOT NULL,
  creator_allocation_bps integer NOT NULL CHECK (creator_allocation_bps BETWEEN 0 AND 200),
  creator_fee_bps integer NOT NULL CHECK (creator_fee_bps BETWEEN 0 AND 80),
  initial_purchase_raw numeric(78,0) NOT NULL DEFAULT 0 CHECK (initial_purchase_raw >= 0),
  request_json jsonb NOT NULL,
  idempotency_key text NOT NULL,
  execution_status text NOT NULL CHECK (execution_status IN ('pending','submitted','confirmed','failed','cancelled')),
  transaction_hash text,
  failure_code text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX token_launches_creator_idempotency_uq ON token_launches (creator_wallet_id, idempotency_key);

CREATE TABLE chain_events (
  id bigserial PRIMARY KEY,
  chain_id bigint NOT NULL,
  block_number numeric(78,0) NOT NULL,
  block_hash text NOT NULL,
  transaction_hash text NOT NULL,
  log_index integer NOT NULL,
  contract_address text NOT NULL,
  topic0 text NOT NULL,
  event_name text,
  payload jsonb NOT NULL,
  finality text NOT NULL CHECK (finality IN ('unconfirmed','confirmed','finalized','removed')),
  observed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (chain_id, transaction_hash, log_index)
);
CREATE INDEX chain_events_block_idx ON chain_events (chain_id, block_number DESC);
CREATE INDEX chain_events_contract_idx ON chain_events (chain_id, lower(contract_address), block_number DESC);

CREATE TABLE indexer_checkpoints (
  chain_id bigint PRIMARY KEY,
  cursor_block numeric(78,0) NOT NULL,
  cursor_block_hash text,
  finalized_block numeric(78,0) NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE trades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  chain_id bigint NOT NULL,
  token_id uuid NOT NULL REFERENCES tokens(id),
  wallet_identity_id uuid REFERENCES wallet_identities(id),
  side text NOT NULL CHECK (side IN ('buy','sell')),
  venue text NOT NULL CHECK (venue IN ('curve','dex')),
  token_amount_raw numeric(78,0) NOT NULL CHECK (token_amount_raw >= 0),
  eth_amount_raw numeric(78,0) NOT NULL CHECK (eth_amount_raw >= 0),
  platform_fee_raw numeric(78,0) NOT NULL DEFAULT 0 CHECK (platform_fee_raw >= 0),
  creator_fee_raw numeric(78,0) NOT NULL DEFAULT 0 CHECK (creator_fee_raw >= 0),
  transaction_hash text NOT NULL,
  block_number numeric(78,0),
  finality text NOT NULL CHECK (finality IN ('unconfirmed','confirmed','finalized','removed')),
  occurred_at timestamptz NOT NULL
);
CREATE UNIQUE INDEX trades_chain_tx_uq ON trades (chain_id, transaction_hash);
CREATE INDEX trades_token_time_idx ON trades (token_id, occurred_at DESC);
CREATE INDEX trades_wallet_time_idx ON trades (wallet_identity_id, occurred_at DESC);

CREATE TABLE token_market_snapshots (
  token_id uuid NOT NULL REFERENCES tokens(id) ON DELETE CASCADE,
  captured_at timestamptz NOT NULL,
  price_usd numeric(38,18),
  market_cap_usd numeric(38,8),
  volume_24h_usd numeric(38,8),
  holders bigint,
  curve_progress_bps integer CHECK (curve_progress_bps BETWEEN 0 AND 10000),
  source text NOT NULL,
  PRIMARY KEY (token_id, captured_at)
);

CREATE TABLE community_rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_id uuid NOT NULL UNIQUE REFERENCES tokens(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  archived_at timestamptz
);

CREATE TABLE community_memberships (
  room_id uuid NOT NULL REFERENCES community_rooms(id) ON DELETE CASCADE,
  wallet_identity_id uuid NOT NULL REFERENCES wallet_identities(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('member','creator','moderator')),
  following boolean NOT NULL DEFAULT false,
  last_read_at timestamptz,
  joined_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (room_id, wallet_identity_id)
);

CREATE TABLE community_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES community_rooms(id) ON DELETE CASCADE,
  author_wallet_id uuid REFERENCES wallet_identities(id),
  kind text NOT NULL CHECK (kind IN ('member','creator-announcement','verified-trade','system')),
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 280),
  reply_to_id uuid REFERENCES community_messages(id),
  verified_trade_id uuid REFERENCES trades(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  moderated_at timestamptz,
  moderation_reason text
);
CREATE INDEX community_messages_room_time_idx ON community_messages (room_id, created_at DESC);

CREATE TABLE moderation_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id uuid NOT NULL REFERENCES community_messages(id),
  reporter_wallet_id uuid NOT NULL REFERENCES wallet_identities(id),
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','resolved','dismissed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz,
  resolved_by_wallet_id uuid REFERENCES wallet_identities(id)
);

CREATE TABLE reward_points_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_identity_id uuid NOT NULL REFERENCES wallet_identities(id),
  season_id text NOT NULL,
  source_type text NOT NULL CHECK (source_type IN ('trade','social','adjustment','reversal')),
  source_key text NOT NULL,
  points integer NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (wallet_identity_id, season_id, source_type, source_key)
);
CREATE INDEX reward_points_wallet_season_idx ON reward_points_ledger (wallet_identity_id, season_id, occurred_at DESC);

CREATE TABLE social_task_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_identity_id uuid NOT NULL REFERENCES wallet_identities(id),
  season_id text NOT NULL,
  task_id text NOT NULL,
  provider text NOT NULL CHECK (provider IN ('x','telegram')),
  provider_subject_hash text,
  status text NOT NULL CHECK (status IN ('pending','verified','rejected')),
  evidence_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (wallet_identity_id, season_id, task_id)
);

CREATE TABLE referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_wallet_id uuid NOT NULL REFERENCES wallet_identities(id),
  referred_wallet_id uuid NOT NULL UNIQUE REFERENCES wallet_identities(id),
  invite_code text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (referrer_wallet_id <> referred_wallet_id)
);
CREATE INDEX referrals_referrer_idx ON referrals (referrer_wallet_id, created_at DESC);

CREATE TABLE claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_identity_id uuid NOT NULL REFERENCES wallet_identities(id),
  claim_type text NOT NULL CHECK (claim_type IN ('airdrop','referral','creator','campaign')),
  asset text NOT NULL,
  amount_raw numeric(78,0) NOT NULL CHECK (amount_raw >= 0),
  idempotency_key text NOT NULL,
  status text NOT NULL CHECK (status IN ('pending','submitted','confirmed','failed')),
  transaction_hash text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (wallet_identity_id, claim_type, idempotency_key)
);

CREATE TABLE admin_roles (
  wallet_identity_id uuid PRIMARY KEY REFERENCES wallet_identities(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('owner','admin','moderator','analyst')),
  permissions text[] NOT NULL DEFAULT '{}',
  active boolean NOT NULL DEFAULT true,
  granted_at timestamptz NOT NULL DEFAULT now(),
  granted_by_wallet_id uuid REFERENCES wallet_identities(id)
);

CREATE TABLE admin_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_wallet_id uuid REFERENCES wallet_identities(id),
  action text NOT NULL,
  target text NOT NULL,
  result text NOT NULL CHECK (result IN ('allowed','blocked','completed','failed')),
  request_id text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX admin_audit_time_idx ON admin_audit_logs (created_at DESC);

CREATE TABLE stored_objects (
  object_key text PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('token-artwork','profile-avatar','export')),
  content_type text NOT NULL,
  size_bytes bigint NOT NULL CHECK (size_bytes >= 0),
  sha256 text NOT NULL,
  owner_wallet_id uuid REFERENCES wallet_identities(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE idempotency_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key text NOT NULL,
  subject text NOT NULL,
  operation text NOT NULL CHECK (operation IN ('token-launch','trade','claim','admin-action')),
  request_hash text NOT NULL,
  response_json jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  UNIQUE (idempotency_key, subject, operation)
);
CREATE INDEX idempotency_expiry_idx ON idempotency_records (expires_at);

COMMIT;
