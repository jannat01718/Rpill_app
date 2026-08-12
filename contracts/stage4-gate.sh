#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"
python3 stage4-static-audit.py
python3 test_math_invariants.py
forge fmt --check
forge build --sizes
forge test -vvv
forge test --match-contract RpillBondingCurveInvariantTest -vvv
forge test --match-test testFuzz -vvv
forge coverage --report summary
printf '%s\n' 'RPILL_STAGE4_CONTRACT_GATE_PASS'
