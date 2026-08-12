# RPILL Smart Contract Stage 5 — Coverage Gap Hardening

## Objective
Stage 5 converts the Stage 4 contract-by-contract coverage audit into executable Foundry tests. It does not add a production DEX/router implementation; that remains a deployment-design blocker.

## Added coverage
- Buy failure boundaries: zero amount, expired deadline, minimum-output slippage.
- Sell failure boundaries: zero amount, expired deadline, selling beyond sold inventory, minimum-ETH slippage.
- Exact fee claim accounting and liability reduction.
- Self-referral redirection to the community fee destination.
- Buy/sell rejection after curve graduation.
- Max-wallet protection during the first 24 hours and expiry after the configured duration.
- Migration failure atomicity and successful retry.
- Factory creation-fee underpayment rejection.
- Factory refund failure atomicity.
- Factory treasury fee-transfer failure atomicity.
- Vesting constructor validation and zero-releasable rejection.
- Oracle constructor boundaries and future-timestamp rejection.
- Stateful invariant: tracked fee credits equal total fee liability.

## Gate changes
`foundry.toml` now enables `via_ir = true`, matching the compiler requirement discovered during the Termux Stage 4 run.

`stage5-gate.sh` runs:
1. static audit,
2. deterministic math invariants,
3. formatting check,
4. optimized via-IR build and size check,
5. full unit suite,
6. stateful bonding-curve invariants,
7. fuzz tests.

`forge coverage` is intentionally not a blocking Termux gate. Foundry coverage disables optimizer/viaIR for accurate source coverage, which reintroduces the known stack-too-deep compiler failure. Coverage should be run separately in a CI/Linux environment capable of an appropriate coverage configuration.

## Remaining critical blocker
A real DEX migrator/router + LP ownership/locking implementation is not yet frozen. The current migration tests use mocks. Mainnet deployment must not proceed until the real migrator is implemented and tested against the selected DEX/pool configuration.

## Verification status
The Stage 4 suite was executed by the user in Termux and reached `RPILL_STAGE4_CONTRACT_GATE_PASS` with 36 tests passing, 0 failing, plus fuzz/invariant passes. The new Stage 5 tests in this package have been source/static sanity checked in the artifact environment, but the artifact environment does not have Forge/Solc; therefore Stage 5 is **not claimed as Foundry-PASS until `./stage5-gate.sh` is run in Termux/CI**.
