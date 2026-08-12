# RPILL Stage 4 — Contract-by-Contract Test Coverage Matrix

Basis: `rpill-production-smart-contract-stage4-security.zip` source/test inventory plus the Termux Stage 4 gate result supplied by the user (`36 tests passed, 0 failed, 0 skipped`, invariant and fuzz gates passed).

## Scope inventory

Production contracts reviewed:
1. `src/RpillToken.sol`
2. `src/CreatorVestingVault.sol`
3. `src/RpillBondingCurve.sol`
4. `src/RpillLaunchFactory.sol`
5. `src/oracles/ChainlinkEthUsdOracle.sol`

Supporting production code reviewed:
- `src/libraries/RpillEconomics.sol`
- `src/interfaces/IRpillDexMigrator.sol`
- `src/interfaces/IRpillPriceOracle.sol`
- `src/interfaces/IRpillTradingGuard.sol`
- `src/interfaces/IAggregatorV3.sol`

Mocks are test infrastructure, not production implementations.

## Existing test suites

- `test/RpillToken.t.sol`
- `test/CreatorVestingVault.t.sol`
- `test/RpillBondingCurve.t.sol`
- `test/RpillBondingCurveInvariant.t.sol`
- `test/RpillLaunchFactory.t.sol`
- `test/ChainlinkEthUsdOracle.t.sol`
- `test/ReentrancySafety.t.sol`

Current Stage 4 gate evidence: 8 suites / 36 tests passed, 0 failed, 0 skipped. Stateful invariants: 256 runs / 128,000 calls per invariant. Fuzz quote monotonicity: 256 runs.

## Coverage matrix

| Contract / area | Existing coverage | Important uncovered or weakly-covered behavior | Risk / priority |
|---|---|---|---|
| `RpillToken` | Fixed 1B supply, initial recipient, zero recipient rejection | Standard ERC20 transfer/approve/transferFrom behavior is mostly delegated to OpenZeppelin and exercised indirectly, but not explicitly asserted in this suite | Low |
| `CreatorVestingVault` | Linear vesting; release at halfway/end | Constructor zero token/beneficiary; zero duration/allocation; release before anything vested; repeated release after fully released; exact start boundary | Medium |
| `RpillBondingCurve` buy | Platform-fee/reserve accounting; final segment; overpay rejection; expired buy deadline; direct ETH rejection; fuzz quote monotonicity | Buy slippage rejection; zero-value buy; max-wallet enforcement and 24h expiry boundary; post-graduation buy rejection; exact creator/referral fee split | High |
| `RpillBondingCurve` sell | Round-trip sell; reserve reduction | Expired sell deadline; zero-token sell; sell slippage; sell > soldTokens; insufficient allowance/balance; post-graduation sell rejection; ETH receiver failure | High |
| Curve fee claims | Reentrancy attack on `claimFees`; fee liability solvency | Successful treasury/community/creator/referrer claims; zero-credit claim; exact liability decrease; receiver that rejects ETH | High |
| Curve migration | Reserved-token/ETH migration path; cannot migrate twice | Migration before graduation; migrator revert/atomic rollback; approval reset after failed/successful migration; malformed migrator response; real DEX adapter behavior | Critical |
| Curve constructor/config | Indirectly exercised by factory-created valid curves | Zero addresses, non-contract token/migrator/pause controller, invalid fee bounds, invalid virtual reserve configurations | Medium |
| Stateful curve invariants | sold <= inventory; token accounting; ETH solvency; virtual-reserve bounds | Fee-credit sum == totalFeeLiability; state monotonicity Curve→Migrating→Dex; no token/ETH accounting drift across fee claims/migration; max-wallet invariant | High |
| `RpillLaunchFactory` launch economics | Fair allocation/fee; Creator 2% split 20/80; invalid Fair config; creator fee >80bps; duplicate/invalid symbol | Underpaid creation fee; exact overpayment refund; failed treasury payment; failed refund; exact max creator fee boundary; creator allocation >2%; different valid allocation values; name min/max boundaries | High |
| Factory admin/access | Owner-only oracle/fee destinations/ownership/migrator; rejects non-contract oracle/migrator; creation/trading pause | Constructor invalid addresses/contracts; transfer ownership to zero; set fee destination zero address; behavior after ownership transfer tested more exhaustively | Medium |
| Factory records/indexing | Basic launch creation necessarily creates records | Explicit launchCount increment, LaunchRecord field equality, `isRpillToken`, symbol hash state, event-field assertions across both modes | Medium |
| `ChainlinkEthUsdOracle` | 8-decimal normalization; zero/negative; stale; incomplete round | Constructor invalid feed/maxAge; feed decimals >18; future timestamp; normalization for 18/0/other decimals; exact stale-age boundary | High |
| `RpillEconomics` | Constants exercised indirectly by factory/curve tests and Python math invariant script | Direct constant relationship assertions (fee shares sum, allocation partition, vesting 20/80 sum, total supply allocation conservation) | Medium |
| Emergency pause | Creation pause; owner-only pause; trading pause blocks buy/sell while quote remains readable; resume | Pause during `Migrating`; confirm migration and fee claims remain usable while trading paused | High |
| Real DEX migration implementation | Only `MockDexMigrator` exists | **No production DEX/router/LP-lock adapter exists to test**. Router, pool fee/type, slippage, initial-price strategy, LP ownership/lock, retry policy remain unimplemented | **Critical blocker** |
| Deployment scripts | Source exists (`DeploySepolia`, `PostDeployCheck`) | No demonstrated fork/Sepolia deployment test in Stage 4 gate; no real-address post-deploy assertions yet | Critical before Sepolia |

## Gate interpretation

The Stage 4 gate PASS is meaningful: the currently implemented unit, fuzz, reentrancy and stateful invariant tests all pass. It does **not** mean the production contract surface has 100% behavioral coverage.

### Current confidence

- Compilation / configured tests: PASS in Termux.
- Core curve accounting invariants: strong for the tested model.
- Access-control / emergency-pause basics: covered.
- Oracle negative-data basics: covered.
- Real DEX migration: not implemented; therefore cannot be production-tested yet.
- Several boundary/failure paths: test gaps remain.

## Required Stage 5 test additions before Sepolia public testing

P0 / critical:
1. Real DEX migrator implementation and dedicated tests, or formally freeze the exact Sepolia DEX/router design first.
2. Migration failure atomicity + retry behavior.
3. Fee-credit conservation invariant: sum of claimable credits equals `totalFeeLiability`.
4. Curve state-transition invariant: no transition backwards from `Migrating`/`Dex`.
5. Buy/sell slippage, deadline, zero amount, post-graduation, and liquidity failure paths.
6. Max-wallet protection enforcement + expiry boundary.
7. Factory payment/refund failure and underpayment paths.
8. Oracle constructor/decimals/future timestamp/boundary tests.

P1 / high value:
9. Vesting invalid schedule and no-release/repeat-release boundaries.
10. Factory metadata/name/allocation boundary matrix and record/event assertions.
11. Successful fee claims for each recipient and liability accounting after claims.
12. Trading pause while graduated: migration and fee claims must remain possible.

P2 / defense in depth:
13. Direct ERC20 behavioral smoke tests.
14. Explicit economics-constant conservation tests.
15. Deployment-script dry-run/fork assertions and post-deploy configuration checks.

## Recommendation

Do not move directly from Stage 4 PASS to mainnet. The next engineering gate should be Stage 5: add the P0/P1 tests above, freeze and implement the DEX migration adapter, run full Foundry unit/fuzz/invariant tests, then perform a Sepolia deployment and end-to-end integration pass.
