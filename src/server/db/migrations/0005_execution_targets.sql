BEGIN;

ALTER TABLE tokens ADD COLUMN IF NOT EXISTS curve_address text;
ALTER TABLE tokens ADD COLUMN IF NOT EXISTS vesting_vault_address text;
ALTER TABLE tokens ADD CONSTRAINT tokens_curve_address_format CHECK (curve_address IS NULL OR curve_address ~ '^0x[0-9a-fA-F]{40}$');
ALTER TABLE tokens ADD CONSTRAINT tokens_vesting_address_format CHECK (vesting_vault_address IS NULL OR vesting_vault_address ~ '^0x[0-9a-fA-F]{40}$');

ALTER TABLE creator_vesting_schedules ADD COLUMN IF NOT EXISTS vault_address text;
ALTER TABLE creator_vesting_schedules ADD CONSTRAINT creator_vesting_vault_format CHECK (vault_address IS NULL OR vault_address ~ '^0x[0-9a-fA-F]{40}$');

ALTER TABLE claims ADD COLUMN IF NOT EXISTS chain_id bigint;
ALTER TABLE claims ADD COLUMN IF NOT EXISTS source_contract_address text;
ALTER TABLE claims ADD CONSTRAINT claims_source_address_format CHECK (source_contract_address IS NULL OR source_contract_address ~ '^0x[0-9a-fA-F]{40}$');

CREATE INDEX IF NOT EXISTS tokens_chain_curve_idx ON tokens(chain_id, lower(curve_address)) WHERE curve_address IS NOT NULL;
CREATE INDEX IF NOT EXISTS claims_wallet_pending_idx ON claims(wallet_identity_id, status) WHERE status IN ('pending','failed');

COMMIT;
