import assert from "node:assert/strict";
import test from "node:test";
import { supportedNetworks, isSupportedExecutionNetwork } from "../src/config/networks";
import { validateLaunchDetails } from "../src/domain/launchValidation";

test("the bundled experimental execution surface advertises Sepolia only", () => {
  assert.deepEqual(supportedNetworks.map((network) => network.id), ["sepolia"]);
  assert.equal(isSupportedExecutionNetwork("sepolia"), true);
  assert.equal(isSupportedExecutionNetwork("base"), false);
  assert.equal(isSupportedExecutionNetwork("robinhood"), false);
});

test("launch validation rejects a network without a verified execution deployment", () => {
  const errors = validateLaunchDetails({
    artwork: { name: "token.png", type: "image/png", size: 1024, width: 256, height: 256 },
    name: "Example Token",
    ticker: "EXAMPLE",
    description: "A sufficiently detailed experimental token description.",
    networkId: "base",
    website: "",
    xUrl: "",
    telegramUrl: "",
  }, new Set());
  assert.match(errors.networkId ?? "", /verified Rpill deployment/);
});
