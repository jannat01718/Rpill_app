# Rpill Smart Contract Stage 6 — Real DEX Migration

Stage 6 replaces the mock-only migration boundary with a production-shaped Uniswap v3 adapter while keeping `IRpillDexMigrator` unchanged.

## Added

- `RpillUniswapV3Migrator.sol`
  - wraps graduation ETH into WETH;
  - creates/initializes a TOKEN/WETH Uniswap v3 pool through the Nonfungible Position Manager;
  - validates an already-initialized pool against the expected launch price;
  - mints a full-range liquidity NFT;
  - bounds unused migration assets and sends only bounded dust to the configured liquidity beneficiary;
  - locks the NFT using the dedicated position locker.
- `RpillV3PositionLocker.sol`
  - immutable beneficiary;
  - protocol-defined lock duration;
  - early release prevention;
  - permissionless fee collection to the beneficiary;
  - permissionless release to the beneficiary after expiry.
- local mocks and `RpillUniswapV3MigratorTest`.
- Sepolia deployment and post-deploy scripts wired to the real migrator.

## Important threat-model note

Uniswap pools are permissionless. An attacker can pre-create/initialize a TOKEN/WETH pool before Rpill migration. The migrator therefore checks the actual pool sqrt price against the expected migration price and reverts outside the configured tolerance. This prevents silent migration at a manipulated price, but a maliciously initialized pool can still cause a denial of service for that fee tier. Treat this as a mainnet architecture item requiring explicit acceptance or a fallback-fee/pool policy before production.

## Termux gate

```bash
./stage6-gate.sh
```

Expected final marker:

```text
RPILL_STAGE6_DEX_MIGRATION_GATE_PASS
```

## Sepolia flow

1. Copy `.env.sepolia.example` to `.env.sepolia` and fill private/operational addresses.
2. Re-verify the official Uniswap Sepolia Position Manager and WETH addresses.
3. Deploy with `DeploySepolia.s.sol`.
4. Populate deployed oracle/migrator/locker/factory addresses from the broadcast output.
5. Run `PostDeployCheck.s.sol`.
6. Launch a token, buy to graduation, call `migrate()`, verify pool + position NFT + locker unlock timestamp on-chain.
