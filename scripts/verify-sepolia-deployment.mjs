import { existsSync, readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createPublicClient, getAddress, http } from "viem";
import { sepolia } from "viem/chains";

function loadSimpleEnv(path) {
  if (!existsSync(path)) return;
  for (const sourceLine of readFileSync(path, "utf8").split(/\r?\n/)) {
    const line = sourceLine.trim();
    if (!line || line.startsWith("#")) continue;
    const separator = line.indexOf("=");
    if (separator < 1) continue;
    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadSimpleEnv(new URL("../.env.local", import.meta.url));

const manifestUrl = new URL("../contracts/deployments/sepolia.json", import.meta.url);
const manifest = JSON.parse(await readFile(manifestUrl, "utf8"));
const rpcUrl = (process.env.SEPOLIA_RPC_URL || process.env.RPILL_RPC_URL_SEPOLIA || process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL || "").trim();
if (!rpcUrl) throw new Error("Set SEPOLIA_RPC_URL or RPILL_RPC_URL_SEPOLIA to a trusted Sepolia HTTPS endpoint.");

const addressAbi = (name) => [{ type: "function", name, stateMutability: "view", inputs: [], outputs: [{ type: "address" }] }];
const uintAbi = (name) => [{ type: "function", name, stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] }];
const client = createPublicClient({ chain: sepolia, transport: http(rpcUrl, { timeout: 15_000, retryCount: 2 }) });
const checks = [];
const fail = (name, expected, actual) => checks.push({ name, ok: false, expected: String(expected), actual: String(actual) });
const pass = (name, actual) => checks.push({ name, ok: true, actual: String(actual) });
const sameAddress = (actual, expected) => getAddress(actual) === getAddress(expected);

async function checkAddressGetter(contract, name, expected) {
  const actual = await client.readContract({ address: getAddress(contract), abi: addressAbi(name), functionName: name });
  sameAddress(actual, expected) ? pass(name, actual) : fail(name, expected, actual);
}
async function checkCode(name, address) {
  const code = await client.getCode({ address: getAddress(address) });
  code && code !== "0x" ? pass(`${name}.code`, `${(code.length - 2) / 2} bytes`) : fail(`${name}.code`, "deployed bytecode", code || "0x");
}

const chainId = await client.getChainId();
chainId === manifest.chainId ? pass("chainId", chainId) : fail("chainId", manifest.chainId, chainId);
for (const [name, address] of [["factory", manifest.factory], ["priceOracle", manifest.priceOracle], ["dexMigrator", manifest.dexMigrator], ["positionLocker", manifest.positionLocker]]) await checkCode(name, address);
await checkAddressGetter(manifest.factory, "owner", manifest.owner);
await checkAddressGetter(manifest.factory, "treasury", manifest.treasury);
await checkAddressGetter(manifest.factory, "communityCampaign", manifest.communityCampaign);
await checkAddressGetter(manifest.factory, "priceOracle", manifest.priceOracle);
await checkAddressGetter(manifest.factory, "dexMigrator", manifest.dexMigrator);
await checkAddressGetter(manifest.dexMigrator, "locker", manifest.positionLocker);
await checkAddressGetter(manifest.dexMigrator, "positionManager", manifest.positionManager);
await checkAddressGetter(manifest.dexMigrator, "weth", manifest.weth);
await checkAddressGetter(manifest.dexMigrator, "liquidityBeneficiary", manifest.liquidityBeneficiary);
await checkAddressGetter(manifest.positionLocker, "migrator", manifest.dexMigrator);
await checkAddressGetter(manifest.positionLocker, "positionManager", manifest.positionManager);
await checkAddressGetter(manifest.positionLocker, "beneficiary", manifest.liquidityBeneficiary);
const price = await client.readContract({ address: getAddress(manifest.priceOracle), abi: uintAbi("ethUsdPriceE18"), functionName: "ethUsdPriceE18" });
price > 0n ? pass("ethUsdPriceE18", price) : fail("ethUsdPriceE18", "> 0", price);
const blockNumber = await client.getBlockNumber();
const failed = checks.filter((check) => !check.ok);
console.log(JSON.stringify({ ok: failed.length === 0, network: "Sepolia", blockNumber: blockNumber.toString(), checks }, null, 2));
if (failed.length) process.exitCode = 1;
