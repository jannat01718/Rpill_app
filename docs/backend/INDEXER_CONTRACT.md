# Indexer and reorg contract

The indexer is responsible for authoritative chain-derived state: launches, trades, migrations, claims and contract events.

Rules:

1. Keep block number **and block hash** for every observation.
2. Deduplicate logs by `(chain_id, transaction_hash, log_index)`.
3. Never mark an event finalized solely because it was observed once.
4. On reorg, mark orphaned observations `removed` and reverse derived projections in one transaction.
5. Maintain one checkpoint per chain and never advance it beyond successfully committed events.
6. Public market/API projections may expose confirmation state; UI must not label unfinalized data as final.
7. Backfills and live ingestion use the same idempotent sink.

Production RPC/indexer endpoints and contract ABIs remain unresolved inputs and are not invented here.
