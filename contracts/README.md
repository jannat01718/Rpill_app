# Rpill Smart Contracts — Stage 1

This directory begins the production smart-contract layer. It is derived from the verified Rpill product/domain specification, not from the legacy HTML implementation.

## Implemented in Stage 1

- `RpillToken.sol` — immutable 1,000,000,000 supply ERC-20.
- `CreatorVestingVault.sol` — linear 60-day vesting for the vested 80% of Creator Launch allocation.
- `RpillBondingCurve.sol` — virtual-reserve constant-product buy/sell core with fees outside curve reserves, fee accrual, graduation state, and DEX-migrator boundary.
- `RpillLaunchFactory.sol` — Fair/Creator launch validation, fixed DEX reserve, creator allocation split, oracle-priced creation fee, and per-launch deployment.
- `IRpillPriceOracle.sol` — provider-neutral ETH/USD oracle boundary.
- `IRpillDexMigrator.sol` — provider-neutral DEX migration boundary.

## Verified economics encoded

- Supply: 1,000,000,000 tokens / 18 decimals.
- Platform trading fee: 1.20%.
- Creator fee: 0–0.80%; total trading fee <= 2.00%.
- Platform fee routing: 75% treasury / 20% referral / 5% community, with missing referral redirected to community.
- Fair Launch: no creator allocation, no creator fee.
- Creator Launch: allocation 0–2%, immediate 20%, vested 80%, 60 days.
- DEX reserve: exactly 140,625,000 tokens (14.0625%).
- Optional first-day max-wallet: 1% / 24h.
- Migration FDV calibration: $40,000.
- Liquidity protection duration passed to migrator: 365 days.

## Deliberately NOT invented

The verified source does not define the exact DEX/router or chain-specific oracle. Therefore Stage 1 uses interfaces for those two integrations rather than silently choosing a protocol.

## Required before deployment

These contracts are **not yet production-deployable**. Before Sepolia deployment:

1. install OpenZeppelin + forge-std;
2. compile with Solidity 0.8.24;
3. add unit/fuzz/invariant tests;
4. resolve Stage 1 review items in `SMART_CONTRACT_STAGE1_REPORT.md`;
5. implement chain-specific oracle adapters;
6. implement/test DEX migrator + liquidity lock behavior;
7. connect generated ABIs to the Next.js `ContractExecutionModule`;
8. complete independent security review before any mainnet deployment.

## Stage 4 emergency/security gate

Stage 4 adds separate owner-controlled creation/trading pauses, contract-address validation, access-control coverage, reentrancy coverage and a stateful invariant suite. Run:

```bash
./stage4-gate.sh
```

A trading pause blocks only curve `buy`/`sell` execution. Quotes remain readable; completed-launch migration and fee claims remain available.
