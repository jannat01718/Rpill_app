BEGIN;


ALTER TABLE outbox_events ADD COLUMN IF NOT EXISTS locked_until timestamptz;
ALTER TABLE outbox_events ADD COLUMN IF NOT EXISTS locked_by text;
CREATE INDEX IF NOT EXISTS outbox_delivery_idx ON outbox_events (created_at) WHERE published_at IS NULL;

CREATE TABLE IF NOT EXISTS transaction_intents (
  id uuid PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('launch','trade','claim','release-vesting')),
  chain_id bigint NOT NULL,
  from_address text NOT NULL CHECK (from_address ~ '^0x[0-9a-fA-F]{40}$'),
  to_address text NOT NULL CHECK (to_address ~ '^0x[0-9a-fA-F]{40}$'),
  data_hex text NOT NULL CHECK (data_hex ~ '^0x[0-9a-fA-F]*$'),
  value_raw numeric(78,0) NOT NULL DEFAULT 0 CHECK (value_raw >= 0),
  status text NOT NULL CHECK (status IN ('prepared','submitted','confirmed','failed')),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  transaction_hash text,
  failure_code text,
  created_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  submitted_at timestamptz,
  confirmed_at timestamptz,
  updated_at timestamptz NOT NULL,
  CHECK (expires_at > created_at)
);
CREATE INDEX IF NOT EXISTS transaction_intents_wallet_time_idx ON transaction_intents (lower(from_address), created_at DESC);
CREATE INDEX IF NOT EXISTS transaction_intents_tx_idx ON transaction_intents (chain_id, transaction_hash) WHERE transaction_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS transaction_intents_pending_idx ON transaction_intents (chain_id, created_at) WHERE status IN ('prepared','submitted');

CREATE TABLE IF NOT EXISTS provider_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_identity_id uuid NOT NULL REFERENCES wallet_identities(id) ON DELETE CASCADE,
  provider text NOT NULL CHECK (provider IN ('x','telegram')),
  provider_subject_hash text NOT NULL,
  connected_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (provider, provider_subject_hash),
  UNIQUE (wallet_identity_id, provider)
);

CREATE TABLE IF NOT EXISTS integration_receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  integration text NOT NULL,
  external_id text NOT NULL,
  status text NOT NULL CHECK (status IN ('received','processed','ignored','failed')),
  payload_hash text NOT NULL,
  payload jsonb NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz,
  failure_code text,
  UNIQUE (integration, external_id)
);
CREATE INDEX IF NOT EXISTS integration_receipts_status_idx ON integration_receipts (integration, status, received_at);

COMMIT;
