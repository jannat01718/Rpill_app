import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 20 || (major === 20 && minor < 9)) {
  console.error(`Node ${process.versions.node} detected. Rpill requires Node >= 20.9.0.`);
  process.exit(1);
}

const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const run = (args) => execFileSync(npm, args, { stdio: "inherit", env: process.env });

if (!existsSync("node_modules/next/package.json")) {
  console.log("Dependencies are not installed. Installing them now...");
  run(["install", "--legacy-peer-deps", "--no-audit"]);
}

console.log("Checking the bundled Sepolia experiment services...");
const preflight = spawnSync(npm, ["run", "experiment:preflight"], { stdio: "inherit", env: process.env });
if (preflight.status !== 0) {
  console.warn("The UI will still start, but indexed market, activity, rewards, rooms and account data require PostgreSQL and applied migrations.");
  console.warn("Start PostgreSQL, run `npm run db:migrate`, then restart `npm run easy`.");
}

console.log("Starting Rpill in Sepolia experimental mode...");
run(["run", "dev"]);
