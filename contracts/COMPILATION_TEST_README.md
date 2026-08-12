# Rpill contracts — compile/test gate

## Required toolchain
- Solidity `0.8.24`
- Foundry (`forge`)
- OpenZeppelin Contracts `v5.4.0`
- forge-std `v1.9.7`

## One-time bootstrap
```bash
cd contracts
./bootstrap-foundry.sh
```

## Repeatable gate
```bash
cd contracts
./test-contracts.sh
```

A release candidate must not be deployed unless all of these pass:
1. `python3 test_math_invariants.py`
2. `forge fmt --check`
3. `forge build --sizes`
4. `forge test -vvv`
5. fuzz tests

## Current policy boundary
The optional first-day max-wallet policy is enforced on purchases from the Rpill bonding curve. The product specification does not explicitly state that arbitrary peer-to-peer ERC-20 transfers must be blocked, so Stage 2 does not silently add transfer restrictions. If product policy requires a transfer-level 1% cap, that must be frozen explicitly before deployment.

## DEX/oracle boundary
Mocks exist only for tests. Production deployment still requires audited chain-specific implementations of `IRpillPriceOracle` and `IRpillDexMigrator`.
