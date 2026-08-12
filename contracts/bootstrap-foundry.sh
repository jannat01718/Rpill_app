#!/usr/bin/env bash
set -euo pipefail
command -v forge >/dev/null 2>&1 || { echo 'ERROR: forge not found. Install Foundry first: https://getfoundry.sh'; exit 2; }
mkdir -p lib
if [ ! -d lib/openzeppelin-contracts ]; then
  forge install OpenZeppelin/openzeppelin-contracts@v5.4.0 --no-commit
fi
if [ ! -d lib/forge-std ]; then
  forge install foundry-rs/forge-std@v1.9.7 --no-commit
fi
forge fmt --check
forge build
forge test -vvv
