# Rpill Smart Contract Stage 3 — oracle and pre-deployment hardening

## Scope
Stage 3 continues directly from the Stage 2 test-ready contract source. It does not replace the current Rpill economics or UI with older LaunchCore/MVP rules.

## Direct source hardening
- Added `ChainlinkEthUsdOracle`, a Chainlink-compatible AggregatorV3 adapter that normalizes ETH/USD to 18 decimals.
- Oracle rejects zero/negative answers, stale rounds, incomplete rounds, future timestamps, zero feed addresses, zero max-age and feeds with unsupported decimals.
- Factory launch creation now reads the oracle once and uses that same price snapshot for both the USD creation fee and bonding-curve calibration.
- Bonding-curve buy/sell now require transaction deadlines to protect users against delayed execution.
- Plain ETH transfers to the bonding curve revert. Forced ETH is isolated from protocol accounting.
- Added `totalFeeLiability`, `unaccountedEth()` and `isSolvent()` so curve reserve and fee liabilities can be inspected independently.
- Fee claims decrement the aggregate fee liability before ETH transfer.

## Tests added/expanded
- 8-decimal oracle normalization to E18.
- stale oracle rejection.
- incomplete round rejection.
- zero/negative price rejection.
- expired trade deadline rejection.
- direct ETH transfer rejection.
- reserve + fee liability solvency checks.
- existing allocation, fee, buy/sell, graduation, migration and fuzz tests remain.

## Sepolia deployment tooling
- `contracts/script/DeploySepolia.s.sol`: Sepolia-only deployment of the oracle adapter and factory.
- `contracts/script/PostDeployCheck.s.sol`: validates deployed code, role wiring, oracle wiring and live oracle output.
- `contracts/sepolia-preflight.sh`: checks Foundry/cast, chain ID, address shapes, non-zero roles and deployer funding without printing the private key.
- `contracts/.env.sepolia.example`: explicit deployment inputs.
- `contracts/deployments/sepolia.json`: remains `NOT_DEPLOYED`; no address or transaction is fabricated.
- Chainlink feed address and DEX migrator address are deliberately environment-supplied rather than guessed or hard-coded.

## DEX boundary
A production `IRpillDexMigrator` is still intentionally not invented. DEX/router/version, pool fee, LP ownership/lock mechanics and migration surplus policy must be frozen and tested before a real migrator is deployed. The current factory requires a non-zero migrator adapter for launches, so Sepolia deployment must use a reviewed testnet migrator implementation/address.

## Validation available in this artifact environment
- Python integer-math regression suite.
- Solidity local-import / delimiter / pragma checks.
- dangerous-pattern scan.
- shell syntax checks.

Authoritative EVM gates still require Foundry on a machine with dependency access:

```bash
cd contracts
./bootstrap-foundry.sh
./stage3-gate.sh
```

Before broadcast:

```bash
set -a; source .env.sepolia; set +a
./sepolia-preflight.sh
forge script script/DeploySepolia.s.sol:DeploySepolia --rpc-url "$SEPOLIA_RPC_URL" --broadcast --verify
```

No Sepolia transaction has been signed or broadcast by this package.
