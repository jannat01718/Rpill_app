# Rpill Smart Contract Stage 4 — emergency controls and invariant hardening

## Scope
Stage 4 continues from Stage 3 and preserves the current Rpill prototype contract economics: fixed 1B supply, 14.0625% DEX reserve, exact ~3 ETH net graduation reserve, 1.20% platform fee, optional creator fee up to 0.80%, optional 1% max-wallet protection for 24 hours, and 365-day liquidity lock input.

This stage deliberately does not import the older MVP's contradictory 2% wallet-cap / no-auto-migration rules into the current contract track.

## Direct contract changes
- Added factory-level `creationPaused` emergency control.
- Added factory-level `tradingPaused` emergency control.
- Both controls are owner-only and emit explicit events.
- Every newly-created bonding curve receives the factory as an immutable `pauseController`.
- Buy and sell execution fail closed while global trading is paused.
- Quotes remain readable during a pause so the UI/indexer can continue to show state.
- Migration and accrued-fee claims remain callable during a trading pause so emergency controls cannot permanently trap a completed launch or legitimate fee liabilities.
- Oracle and DEX migrator addresses must now contain deployed bytecode in the factory constructor and owner update functions.
- Bonding curves also reject non-contract token, migrator, or pause-controller addresses at construction.

## Security tests added
- non-owner cannot pause launch creation.
- creation pause blocks only new launches and leaves an existing curve usable when trading is open.
- non-owner cannot pause trading.
- trading pause blocks buy and sell.
- trading can be resumed by the owner.
- quote functions remain readable while paused.
- non-owner cannot change oracle, fee destinations, ownership, migrator, or pause controls.
- oracle/migrator configuration rejects EOAs.
- migration cannot execute twice.
- malicious fee recipient cannot reenter `claimFees`.

## Stateful invariant suite added
`RpillBondingCurveInvariant.t.sol` drives repeated buy/sell sequences and asserts:
- sold tokens never exceed curve inventory.
- curve token balance always equals `curveInventory + dexLiquidityReserve - soldTokens` before migration.
- ETH balance always covers net curve reserve plus fee liabilities.
- virtual reserves remain inside configured start/end bounds.

## Stage 4 local/static validation performed here
- 22 Solidity source/test/script files scanned.
- local Solidity imports resolved.
- Solidity delimiter/pragma checks passed.
- dangerous-pattern scan returned zero for `tx.origin`, `delegatecall`, `selfdestruct`, and inline assembly.
- Python integer-math regression suite passed.
- shell script syntax checks passed.

## Authoritative EVM gate
This artifact environment still does not contain Foundry/Solc, so bytecode compilation and EVM execution are not falsely reported as passing.

On a Foundry-capable machine:

```bash
cd contracts
./bootstrap-foundry.sh
./stage4-gate.sh
```

`stage4-gate.sh` runs formatting, build sizes, all unit tests, stateful invariants, fuzz tests, and coverage.

## Remaining blockers before Sepolia broadcast
1. Run the authoritative Stage 4 Foundry gate and directly fix every compiler/test failure.
2. Freeze and implement/review the real Sepolia DEX migrator (DEX/router/version, pool fee, price initialization, LP owner/locker, slippage and failure/retry behavior).
3. Supply and verify the real ETH/USD feed address and freshness policy through the existing oracle adapter.
4. Decide the owner operational model. A deployer EOA is acceptable only for controlled test deployment; mainnet administration requires a reviewed multisig/timelock model.
5. Verify contracts on Sepolia and run post-deployment wiring checks.

No deployment transaction or address is fabricated by this package.
