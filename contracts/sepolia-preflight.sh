#!/usr/bin/env bash
set -euo pipefail
for cmd in forge cast python3; do
  command -v "$cmd" >/dev/null 2>&1 || { echo "ERROR: missing command: $cmd"; exit 2; }
done
: "${SEPOLIA_RPC_URL:?ERROR: SEPOLIA_RPC_URL missing}"
: "${DEPLOYER_PRIVATE_KEY:?ERROR: DEPLOYER_PRIVATE_KEY missing}"
: "${RPILL_OWNER_ADDRESS:?ERROR: RPILL_OWNER_ADDRESS missing}"
: "${PROTOCOL_TREASURY_ADDRESS:?ERROR: PROTOCOL_TREASURY_ADDRESS missing}"
: "${RPILL_COMMUNITY_CAMPAIGN_ADDRESS:?ERROR: RPILL_COMMUNITY_CAMPAIGN_ADDRESS missing}"
: "${RPILL_DEX_MIGRATOR_ADDRESS:?ERROR: RPILL_DEX_MIGRATOR_ADDRESS missing}"
: "${RPILL_ETH_USD_FEED_ADDRESS:?ERROR: RPILL_ETH_USD_FEED_ADDRESS missing}"

CHAIN_ID=$(cast chain-id --rpc-url "$SEPOLIA_RPC_URL")
[ "$CHAIN_ID" = "11155111" ] || { echo "ERROR: expected Sepolia chainId 11155111, got $CHAIN_ID"; exit 3; }

for var in RPILL_OWNER_ADDRESS PROTOCOL_TREASURY_ADDRESS RPILL_COMMUNITY_CAMPAIGN_ADDRESS RPILL_DEX_MIGRATOR_ADDRESS RPILL_ETH_USD_FEED_ADDRESS; do
  value=${!var}
  [[ "$value" =~ ^0x[0-9a-fA-F]{40}$ ]] || { echo "ERROR: invalid address in $var"; exit 4; }
  [ "$value" != "0x0000000000000000000000000000000000000000" ] || { echo "ERROR: zero address in $var"; exit 4; }
done

DEPLOYER=$(cast wallet address --private-key "$DEPLOYER_PRIVATE_KEY")
BALANCE=$(cast balance "$DEPLOYER" --rpc-url "$SEPOLIA_RPC_URL")
[ "$BALANCE" != "0" ] || { echo "ERROR: deployer has zero Sepolia ETH"; exit 5; }

echo "RPILL_SEPOLIA_PREFLIGHT_PASS"
echo "deployer=$DEPLOYER"
echo "balanceWei=$BALANCE"
