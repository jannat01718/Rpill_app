# Rpill Fresh Production Audit

Status: production-clean source pass completed on the Stage 7.1 wallet-fixed base.

## Runtime cleanup
- Runtime fixture/seed datasets removed from Market, Activity, Leaderboard, Community, Account, Rewards and Token Workspace paths.
- Runtime mock/prototype adapters removed; API/indexer adapters are now the only runtime data source.
- Data mode is production-only and fails closed when a backend capability is missing.
- Development page/shell routes (`/dev`, dev shell) removed. The guarded dev-storage delivery API remains intentionally available only outside production and returns 404 whenever `NODE_ENV=production`.
- Historical unverified Sepolia candidate manifest removed from active deployment config.
- Verified Sepolia manifest remains the sole active deployment manifest.

## Launch / trading cleanup
- Create-token flow no longer falls back to a mock factory adapter.
- Initial purchase is constrained to zero until the second on-chain transaction is implemented.
- Synthetic ETH/USD and fixed gas estimates were removed from launch validation/review.
- Factory reads the real creation fee on Sepolia at execution time.
- Trading context no longer invents wallet token balances, referral counts, eligible-trade counts, or an ETH/USD oracle value.
- Trading quotes fail closed until a verified indexed oracle value is available.

## Wallet / execution
- WalletConnect + injected wallet fallback logic from Stage 7.1 preserved.
- Sepolia execution uses the verified factory and a real public Sepolia RPC fallback; `RPILL_RPC_URL_SEPOLIA` can override it.
- Connected wallet remains the transaction signer. No private key is stored in the application.

## Source hygiene
- No runtime source references remain to seed/mock/prototype/fake fixture data.
- No duplicate identical files detected under `src/`.
- Local/alias import resolution check passes for source files.
- Navigation targets correspond to existing application routes.
- Dependency security overrides from the previously audited 0-vulnerability dependency graph are preserved.

## Intentionally retained test mocks
Solidity mocks under `contracts/src/mocks` are retained because they are imported by Foundry tests only. They are not runtime application data and are not referenced by the Sepolia deployment manifest.

## Remaining production dependencies
The application intentionally fails closed if PostgreSQL/indexer, social verification, object storage, or other backend modules required by a feature are not configured. Missing services are not replaced with fabricated UI data.
