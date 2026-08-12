import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { getMigrationStatus } from "../src/server/db/migrations";
import { query } from "../src/server/db/pool";

function loadSimpleEnv(path: string): void {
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

async function main() {
  loadSimpleEnv(resolve(process.cwd(), ".env.local"));
  const required = [
    "DATABASE_URL",
    "RPILL_AUTH_DOMAIN",
    "RPILL_AUTH_URI",
    "RPILL_ALLOWED_ORIGINS",
    "RPILL_RPC_URL_SEPOLIA",
    "RPILL_CONTRACT_EXECUTION_MODULE",
    "RPILL_CHAIN_PROJECTOR_MODULE",
    "RPILL_INDEXER_WATCH_CONFIG_JSON",
  ] as const;
  const missing = required.filter((name) => !process.env[name]?.trim());
  const warnings = [
    ...(!process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID?.trim() ? ["walletconnect_not_configured_injected_wallet_only"] : []),
    ...(!process.env.RPILL_SOCIAL_VERIFICATION_MODULE?.trim() ? ["social_tasks_require_a_verification_module"] : []),
    ...(!process.env.RPILL_REALTIME_WEBHOOK_URL?.trim() ? ["realtime_webhook_not_configured_rooms_use_polling"] : []),
  ];
  if (missing.length) {
    console.error(JSON.stringify({ ok: false, phase: "configuration", missing, warnings }, null, 2));
    process.exit(1);
  }
  await query("SELECT 1");
  const migrations = await getMigrationStatus();
  const pendingMigrations = migrations.filter((migration) => migration.pending).map((migration) => migration.name);
  if (pendingMigrations.length) {
    console.error(JSON.stringify({ ok: false, phase: "database", pendingMigrations, warnings }, null, 2));
    process.exit(1);
  }
  console.log(JSON.stringify({ ok: true, mode: "sepolia-experiment", database: true, migrations: true, warnings }, null, 2));
}

main().catch((error) => {
  console.error(JSON.stringify({ ok: false, phase: "connectivity", error: error instanceof Error ? error.message : String(error) }, null, 2));
  process.exit(1);
});
