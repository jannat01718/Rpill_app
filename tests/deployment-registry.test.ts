import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { sepoliaDeployment } from "../src/contracts/deployments";

const manifest = JSON.parse(
  readFileSync(new URL("../contracts/deployments/sepolia.json", import.meta.url), "utf8"),
) as Record<string, unknown>;

test("frontend registry matches the verified Sepolia manifest", () => {
  for (const key of ["chainId", "factory", "priceOracle", "dexMigrator", "positionLocker", "positionManager", "weth"] as const) {
    assert.equal(sepoliaDeployment[key], manifest[key], `${key} differs from the deployment manifest`);
  }
});

test("Sepolia manifest contains valid contract addresses", () => {
  for (const key of ["factory", "priceOracle", "dexMigrator", "positionLocker", "positionManager", "weth"] as const) {
    assert.match(String(manifest[key]), /^0x[0-9a-fA-F]{40}$/, `${key} is not an Ethereum address`);
  }
  assert.equal(manifest.chainId, 11155111);
});
