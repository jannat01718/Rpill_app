# RPILL Sepolia Finalization Report — v0.18.4

Date: 2026-08-11

## Verdict

The recovered Sepolia deployment is live, internally consistent, and reusable. The clean application source is wired to the verified deployment registry and the launch transaction builder. The complete native Foundry build and test suite now passes. The package is integration-ready, but it is not yet fully live-production-ready because database, indexer/projector, realtime, storage, social verification, oracle service, and settlement configuration are not available in this environment. Real wallet-signed launch/trade/claim transactions were not submitted.

## Verified deployment

- Chain: Sepolia (`11155111`)
- Factory: `0x8eF25774F5f4df852f1fcAaf1949814F1623aCAa`
- Price oracle: `0x97ecd019BD767AeBe01FefFc886cf9EaF8f6065b`
- DEX migrator: `0xe12a704249B7aE928daaA5906785560101D0EFf1`
- Position locker: `0x5c49a8fda61daf2439744b0f28116b6a9d7e414e`
- Owner/treasury/community/liquidity beneficiary: `0x9a5c73954fA41e462EA1BfD362909B9Fd2298d8e`
- Uniswap position manager: `0x1238536071E1c677A632429e3655c799b22cDA52`
- WETH: `0xfff9976782d46cc05630d1f6ebab18b2324d6b14`

Live verification at block `11467028` passed all 18 checks: chain ID, bytecode on four RPILL contracts, ownership/configuration relationships, DEX/locker relationships, and non-zero ETH/USD oracle price.

## Completed fixes

- Restored reproducible `package-lock.json` and verified a clean `npm ci`.
- Added a read-only live Sepolia verification command.
- Added registry/manifest consistency tests.
- Replaced the broad Wagmi connector barrel import with direct injected and WalletConnect imports, removing optional MetaMask/Coinbase/Porto build warnings.
- Marked deployment-mounted integration modules as webpack-ignored dynamic imports.
- Added CSP alongside the existing HSTS and security headers.
- Changed preflight execution to avoid `tsx` IPC dependence in restricted environments.
- Applied canonical Foundry formatting to Solidity sources/tests/scripts.

## Exact verification results

| Command | Result |
|---|---|
| `npm ci --legacy-peer-deps` | PASS — 406 packages installed |
| `npm run typecheck` | PASS |
| `npm test` | PASS — 2/2 |
| `npm audit --omit=dev --audit-level=moderate` | PASS — 0 vulnerabilities |
| `npm run contracts:verify:sepolia` | PASS — 18/18 live checks |
| `forge fmt --check` | PASS |
| `forge build --sizes` | PASS — Solc 0.8.24, optimizer 200, `via_ir=true`, 83 files |
| `forge test -vv` | PASS — 11 suites, 53/53 tests, 0 failed/skipped |
| `python3 contracts/stage4-static-audit.py` | PASS — 32 files, 0 errors |
| `python3 contracts/test_math_invariants.py` | PASS |
| `next build --webpack` | Compilation PASS; one transitive Viem/Ox Tempo warning remains |
| `npm run release:preflight` | EXPECTED BLOCK — 19 missing external production settings; fail-closed works |

## Foundry test status

Foundry `1.7.1`, OpenZeppelin `5.4.0`, and forge-std `1.9.7` were used with a writable isolated compiler cache. Native Solc `0.8.24` compiled all 83 files with optimizer runs `200` and `via_ir=true`. All 11 suites passed: 53 tests passed, 0 failed, and 0 skipped. This includes unit, fuzz, invariant, reentrancy, DEX migration, buy, sell, fee accounting, and fee-claim coverage. The invariant suite completed 256 runs per invariant with 128,000 calls per run report.

Reproduce locally:

```bash
cd contracts
./bootstrap-foundry.sh
./stage6-gate.sh
```

## Signed-flow status

- Launch: transaction intent generation is implemented and points to the verified Factory. A real wallet signature was not requested or submitted.
- Buy/sell: blocked safely. The current production module is launch-only and the database does not persist a verified bonding-curve address mapping needed to construct safe trade calls.
- Claims: blocked safely. No verified deployed claims settlement contract/address or claim proof schema is configured.
- Vesting release: the Solidity vault supports `release()`, but the backend lacks a verified schedule-to-vault address mapping.
- Migration: contract wiring is live-verified; a real graduation transaction was not forced because that would require funded signed trading activity.

## External blockers reported by preflight

Database URL; auth domain/URI/origins; Sepolia, Robinhood, and Base RPC settings; contract execution mount; chain projector; realtime URL/secret; social verification provider; oracle service; object-storage endpoint/bucket/region/credentials; indexer source. WalletConnect is reported as a warning when its project ID is absent.

## Manual wallet checklist

1. Keep the private key/seed phrase out of chat and source control.
2. Configure `.env.local` from the templates and use Sepolia chain `11155111`.
3. Connect MetaMask, reject once, reconnect, change account, change network, and disconnect/reconnect.
4. Create a zero-initial-purchase test launch and confirm the Factory target and creation fee before signing.
5. Save the confirmed transaction hash and indexed token/curve/vault addresses.
6. Add the verified curve and settlement mappings before enabling buy/sell/claim controls.
7. Re-run preflight and the full Foundry gate before any mainnet deployment.

## Known warning

The production build retains one non-blocking transitive dynamic-import warning from Viem/Ox's Tempo module. Application-owned dynamic import warnings and optional wallet connector missing-module warnings were removed.
