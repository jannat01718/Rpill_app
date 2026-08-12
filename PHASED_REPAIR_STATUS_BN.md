# Rpill v0.18.8 ধাপে ধাপে Repair Status

## Baseline lock

- Archive entry: 626
- Actual source/document file: 470
- TypeScript/TSX file: 341
- API route: 30
- `npm ci`: pass
- `npm run typecheck`: pass
- Existing automated tests: 2/2 pass
- `npm run build`: pass (one upstream `viem/ox` dynamic-import warning)
- Production dependency audit: 0 known vulnerability
- Solidity math invariant/static scan: pass
- Full Foundry suite: pending (`forge` is not installed in the current audit environment)

## Phase status

1. Baseline lock — completed
2. Sepolia experimental-mode configuration — completed
3. Wallet authentication and connection reliability — completed
4. Token creation/artwork/transaction lifecycle — completed
5. Buy/sell, receipt/indexer and 20-point trade reward — completed
6. Market, chart, Activity, Leaderboard and Profile — completed
7. Rewards tasks, fee claims, referral and vesting — completed
8. Rooms, Admin and UI polish — completed
9. Database, migrations, workers and runtime integration hardening — completed at source/release level
10. Sepolia verification and final source release archive — completed

## Phase 9 current verification boundary

- Production dependency audit: 0 known vulnerabilities across 358 production dependencies.
- TypeScript: pass; automated tests: 12/12 pass; optimized production build: pass.
- Experimental preflight correctly fails closed when PostgreSQL is not running; this audit environment had no database on 127.0.0.1:5432.
- Foundry was unavailable, so the Solidity runtime suite could not be rerun here; the bundled static/invariant audit remains the contract verification evidence.
- Sepolia is the only enabled execution network. Base and Robinhood remain metadata-only until verified deployments exist.

## Phase 9 worker hardening

- Receipt settlement now uses an exclusive renewable PostgreSQL lease, preventing concurrent workers from producing duplicate settlement events.
- Receipt updates require the intent to remain submitted, so a stale worker cannot settle the same intent twice.
- Indexer network stages renew and verify ownership of their lease; a worker that loses the lease cannot advance the checkpoint.
- Failed outbox events receive bounded exponential retry delay instead of being selected repeatedly in the same batch and starving later events.
- Retry delay has automated coverage and is capped at five minutes.
- Contract math invariants and the bundled 32-file Solidity static audit pass with zero static errors.
- PostgreSQL-backed execution and Foundry remain deployment-environment certification items tracked after Phase 10; their probes have started and fail closed when services are absent.

## Phase 10 verification

- Stored referral attribution is now forwarded into both buy and sell contract calls, enabling actual on-chain referral fee accrual.
- Indexer launcher runs only chain IDs present in the watch configuration; Sepolia-only experiments no longer fail by attempting Base or Robinhood.
- Maintenance scripts load `.env.local` consistently and use `node --import tsx`, avoiding direct-tsx IPC failures in restricted/Termux-like environments.
- Live Sepolia verification passed for factory, oracle, DEX migrator, position locker, ownership/configuration getters and a positive oracle price.
- TypeScript, 16 automated tests, 33-route production build, dependency audit, Solidity static audit and math invariants passed.
- Final source archive preserves `.env.local`, contract environment files, Solidity sources, migrations, reports and runtime follow-up instructions.

The bundled execution and verified deployment currently support Sepolia. Base and Robinhood wallet metadata remain available in the code, but those networks must not be offered for launch/trade execution until matching verified deployments are added.

## Phase 4 verification

- Token artwork bytes are uploaded before launch submission.
- PNG/JPEG/WebP signatures and dimensions are inspected server-side.
- MIME mismatch, files over 5 MB, images below 128×128 and extreme dimensions are rejected.
- Stored object keys are wallet-scoped and required by the launch service.
- The chain projector carries artwork and public links into the indexed token record.
- Local experimental artwork has a guarded public read route; production storage uses signed URLs.
- Upload, wallet rejection and launch errors are rendered as controlled review errors.
- Automated tests: 8/8 pass.
- Production build: pass, 33 routes.

## Phase 5 verification

- Token workspace and trade intents read the verified Sepolia ETH/USD oracle.
- A trade intent records its trusted oracle snapshot for reward settlement.
- Connected wallet ERC-20 balance and today's eligible-trade count feed the sell/reward UI.
- Sell approval must confirm successfully before the sell transaction is requested.
- Finalized indexed app trades receive 20 Points when they meet the configured $50 minimum and daily cap of 10.
- Reward uniqueness is keyed by chain and transaction hash; projector replay cannot award twice.
- Failed, reverted, removed, non-app and undersized trades receive no Points.
- Reward ledger entries automatically appear in Activity and Leaderboard queries.
- Automated tests: 10/10 pass.
- TypeScript and production build: pass.

## Phase 7 verification

- Rewards Refresh performs a real authenticated snapshot fetch and reports failures.
- Social tasks can award only during the configured season and still fail closed without a trusted provider.
- `/ref/[code]` validates and stores an HttpOnly attribution cookie, then applies it once at signed-wallet authentication.
- Self-referral and duplicate referred-wallet attribution are blocked by query rules and database uniqueness.
- Referral volume is calculated from finalized trades by attributed wallets.
- Invite copy produces an absolute URL while the UI remains hydration-safe.
- Projected creator vesting now matches the verified contract's 60-day duration, not 365 days.
- Migration 0006 corrects previously indexed vesting end dates.
- Account vesting no longer applies the 80% factor twice.
- Automated tests: 11/11 pass.
- TypeScript and production build: pass; referral route included.

## Phase 6 verification

- Token Trades tab now renders the latest 50 indexed trades instead of a placeholder.
- Invalid/null chart prices are excluded before rendering.
- Activity exposes confirmed/finalized trades only and has a real API refresh with failure feedback.
- Leaderboard volume is derived from indexed raw ETH volume and the verified oracle instead of always returning zero.
- Buy/Sell projection updates wallet portfolio balances only when a new trade row is inserted, preventing replay drift.
- Profile supports real refresh and clears stale data on wallet change or disconnect.
- Leaderboard refresh failures are handled without an unhandled client error.
- Automated tests: 10/10 pass.
- TypeScript and production build: pass.

## Phase 8 verification

- Admin navigation is reachable while all authorization remains enforced by the server.
- Admin requests always leave the busy state and render controlled API failures.
- Only the five backend-supported admin writes remain actionable; unconfigured token, treasury, reward, security and permission controls are visibly read-only.
- Token-room labels now distinguish five-second polling from a push/realtime transport.
- Campaign slides pause on hover and keyboard focus and respect reduced-motion preferences.
- Static ticker values are explicitly identified as an experimental snapshot instead of live market data.
- Automated tests: 11/11 pass.
- TypeScript and production build: pass, 33 routes (one upstream viem/ox dynamic-import warning).
