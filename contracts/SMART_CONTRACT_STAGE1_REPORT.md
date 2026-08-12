# Smart Contract Stage 1 Report

## Status

Architecture and first implementation pass completed. No legacy HTML/CSS/JS was used.

## Source-of-truth rules carried into Solidity

The implementation follows the verified feature spec and the existing TypeScript economics/domain modules for supply, allocations, fees, vesting, max-wallet timing, constant-product virtual reserves, and graduation calibration.

## Important review items before Stage 2

1. **Max-wallet scope:** the verified spec says 1% for 24h when enabled, but does not explicitly state whether peer-to-peer token transfers must be restricted. Stage 1 enforces it on curve buys only. This must be finalized before deployment.
2. **DEX migration:** exact DEX/router is unspecified. `IRpillDexMigrator` is an explicit boundary; no router has been invented.
3. **Oracle:** exact on-chain oracle is unspecified. `IRpillPriceOracle` is an explicit boundary and must enforce freshness in its implementation.
4. **Migration authority:** Stage 1 allows the creator to configure the one-time migrator. This is intentionally provisional and should move to factory/governance-controlled configuration in Stage 2.
5. **Sell accounting review:** sell reserve/fee accounting must be covered by invariants before deployment.
6. **Creation fee collection:** factory calculates $2/$5 equivalent using the configured oracle and routes creation fees to treasury; this must be tested against stale/volatile oracle data.
7. **No emergency admin trading controls:** no pause/upgrade mechanism has been added because it is not defined by the verified source. Governance/emergency policy must be explicitly decided rather than guessed.

## Stage 2 gate

Do not deploy until compile + unit + fuzz + invariant tests are green and the unresolved policy items above are explicitly decided.
