#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"
python3 stage4-static-audit.py
python3 test_math_invariants.py
forge fmt --check
forge build --sizes
forge test -vv
forge test --match-contract RpillBondingCurveInvariantTest -vv
forge test --match-test testFuzz -vv
printf '%s\n' 'RPILL_STAGE5_COVERAGE_GAP_GATE_PASS'
printf '%s\n' 'NOTE: forge coverage is intentionally advisory on Termux because coverage disables viaIR and triggers stack-too-deep in this codebase.'
