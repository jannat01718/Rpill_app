# Rpill Smart Contract Stage 2 — security/test readiness

## Direct source corrections
- Removed creator-selected migrator authority from per-token curves. The factory owner now selects the DEX migrator used by future launches; each curve stores that migrator immutably. This closes the Stage-1 arbitrary-migrator/rug boundary.
- Added `ReentrancyGuard` to launch creation because creation fee/refund paths perform external ETH calls.
- Added distinct fee-transfer/refund errors.
- Added on-chain token metadata constraints: name 2–32 bytes, symbol 2–8 uppercase ASCII letters/numbers, and duplicate symbols rejected per factory/chain.
- Changed final-segment gross cap calculation to ceiling division. This removes the possible 1-wei graduation dead zone from floor inversion.
- Buy no longer silently clips net ETH while charging fees on the full gross input; final-segment overpayment reverts.
- Sell now requires `grossEth <= netEthRaised`, preventing curve-reserve accounting from being consumed by unrelated/direct ETH or accrued fee balances.
- Migration zeroes `netEthRaised` after sending it and clears migrator approval after migration.
- Added explicit zero-amount validation.

## Added tests
- fixed 1B token supply
- zero-recipient rejection
- 60-day linear vesting + staged releases
- Fair Launch allocations and $2/ETH-price fee conversion
- Creator Launch 2% allocation, 20/80 split, 0.8% fee
- Fair/Creator invalid configuration rejection
- token metadata and duplicate-symbol rejection
- owner-only migrator updates
- platform fee split 75/20/5
- no-referrer redirect to community
- buy/sell accounting round trip
- exact final-segment graduation without 1-wei dead zone
- final-segment overpayment rejection
- migration through factory-selected migrator with 365-day lock parameter
- quote monotonic fuzz test
- independent Python integer-math regression/fuzz checks

## Tests executed in this environment
- Independent arithmetic/invariant suite: PASS (`RPILL_MATH_INVARIANTS_PASS`).
- Solidity local-import/brace/pragma static scan: 13 files, 0 errors.
- Dangerous-source scan: no `tx.origin`, `delegatecall`, `selfdestruct`, or inline assembly in Rpill contract sources.

## Compiler execution limitation
This execution container does not contain `forge`/`solc`, and outbound package/binary retrieval is unavailable from the container runtime. Therefore an actual Solidity bytecode compilation cannot truthfully be marked PASS here. The repository now contains a pinned Foundry bootstrap and full compile/test gate for a normal networked development machine or Termux environment with Foundry installed.

## Deployment blockers that remain intentionally open
- production `IRpillPriceOracle` implementation with stale-price protection
- production `IRpillDexMigrator` implementation for the selected TOKEN/WETH DEX and LP lock mechanism
- explicit product decision on whether the 1%/24h max-wallet rule applies only to bonding-curve acquisition or all ERC-20 transfers
- external smart-contract security review before mainnet
