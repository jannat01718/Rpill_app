# Rpill persistence contract

The canonical Stage 15 persistence target is PostgreSQL. `migrations/0001_initial.sql` is provider-neutral SQL and intentionally does not select a hosted database vendor.

Key rules:

- EVM/token amounts are stored as raw integer units in `NUMERIC(78,0)`, never floating point.
- Wallet and contract addresses preserve checksum-capable text while uniqueness is enforced case-insensitively with `lower(...)` indexes.
- Authentication cookies must contain opaque random tokens; only SHA-256 token hashes are persisted.
- Chain events are uniquely identified by `(chain_id, transaction_hash, log_index)` and retain block hashes/finality so reorgs can be reconciled.
- Reward points are ledger entries, not a mutable browser balance.
- Admin actions and authorization decisions are auditable server-side.
- Idempotency records guard token launch, trade, claim and privileged admin writes.

No database connection library is selected until a reachable production package registry/runtime is available.
