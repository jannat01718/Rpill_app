#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"
python3 stage4-static-audit.py
python3 test_math_invariants.py
forge fmt --check
forge build --sizes
forge test -vv
forge test --match-contract RpillUniswapV3MigratorTest -vv
forge test --match-contract RpillBondingCurveInvariantTest -vv
forge test --match-test testFuzz -vv
printf '%s\n' 'RPILL_STAGE6_DEX_MIGRATION_GATE_PASS'
printf '%s\n' 'NOTE: Sepolia deployment still requires live RPC addresses, funded deployer, and an end-to-end on-chain migration transaction.'
