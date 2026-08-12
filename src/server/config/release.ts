import { isSafeConfiguredModulePath } from "@/server/config/modulePath";
export type ReadinessSeverity = "blocker" | "warning";
export interface ReadinessIssue { code: string; severity: ReadinessSeverity; message: string; }

const has = (name: string) => Boolean(process.env[name]?.trim());
const value = (name: string) => process.env[name]?.trim() ?? "";
const isUrl = (name: string) => {
  const current = value(name);
  if (!current) return false;
  try { new URL(current); return true; } catch { return false; }
};
const isHttpsUrl = (name: string) => {
  const current = value(name);
  if (!current) return false;
  try { return new URL(current).protocol === "https:"; } catch { return false; }
};

const requiredProduction = [
  "DATABASE_URL", "RPILL_AUTH_DOMAIN", "RPILL_AUTH_URI", "RPILL_ALLOWED_ORIGINS",
  "RPILL_RPC_URL_SEPOLIA",
  "RPILL_CONTRACT_EXECUTION_MODULE", "RPILL_CHAIN_PROJECTOR_MODULE",
  "RPILL_REALTIME_WEBHOOK_URL", "RPILL_REALTIME_WEBHOOK_SECRET",
  "RPILL_SOCIAL_VERIFICATION_MODULE", "RPILL_ORACLE_BASE_URL",
  "RPILL_STORAGE_ENDPOINT", "RPILL_STORAGE_BUCKET", "RPILL_STORAGE_REGION",
  "RPILL_STORAGE_ACCESS_KEY_ID", "RPILL_STORAGE_SECRET_ACCESS_KEY",
] as const;

export function getProductionReadinessIssues(): ReadinessIssue[] {
  const issues: ReadinessIssue[] = [];
  for (const name of requiredProduction) {
    if (!has(name)) issues.push({ code: `missing_${name.toLowerCase()}`, severity: "blocker", message: `${name} is required for a full production deployment.` });
  }
  if (!has("RPILL_INDEXER_ADAPTER_MODULE") && !has("RPILL_INDEXER_WATCH_CONFIG_JSON")) {
    issues.push({ code: "missing_indexer_source", severity: "blocker", message: "Configure RPILL_INDEXER_ADAPTER_MODULE or RPILL_INDEXER_WATCH_CONFIG_JSON." });
  }
  for (const name of ["RPILL_AUTH_URI","RPILL_RPC_URL_SEPOLIA","RPILL_REALTIME_WEBHOOK_URL","RPILL_ORACLE_BASE_URL","RPILL_STORAGE_ENDPOINT"] as const) {
    if (has(name) && !isUrl(name)) issues.push({ code: `invalid_${name.toLowerCase()}`, severity: "blocker", message: `${name} must be a valid absolute URL.` });
    else if (has(name) && !isHttpsUrl(name)) issues.push({ code: `non_https_${name.toLowerCase()}`, severity: "blocker", message: `${name} must use HTTPS in production.` });
  }
  if (has("DATABASE_URL") && !/^postgres(ql)?:\/\//i.test(value("DATABASE_URL"))) {
    issues.push({ code: "invalid_database_url", severity: "blocker", message: "DATABASE_URL must use postgres:// or postgresql://." });
  }
  if ((process.env.DATABASE_SSL_MODE ?? "require").trim().toLowerCase() === "disable") {
    issues.push({ code: "database_tls_disabled", severity: "blocker", message: "DATABASE_SSL_MODE cannot be disable in production." });
  }
  if (process.env.RPILL_LOCAL_STORAGE_DIR?.trim()) {
    issues.push({ code: "local_storage_in_production", severity: "blocker", message: "RPILL_LOCAL_STORAGE_DIR is development-only." });
  }
  const origins = value("RPILL_ALLOWED_ORIGINS").split(",").map(v=>v.trim()).filter(Boolean);
  if (origins.some(v => !/^https:\/\//i.test(v))) {
    issues.push({ code: "non_https_origin", severity: "blocker", message: "Production allowed origins must use HTTPS." });
  }
  if (has("RPILL_REALTIME_WEBHOOK_SECRET") && value("RPILL_REALTIME_WEBHOOK_SECRET").length < 32) {
    issues.push({ code: "weak_realtime_webhook_secret", severity: "blocker", message: "RPILL_REALTIME_WEBHOOK_SECRET must contain at least 32 characters." });
  }
  if (has("RPILL_INDEXER_WATCH_CONFIG_JSON")) {
    try { JSON.parse(value("RPILL_INDEXER_WATCH_CONFIG_JSON")); }
    catch { issues.push({ code: "invalid_indexer_watch_json", severity: "blocker", message: "RPILL_INDEXER_WATCH_CONFIG_JSON must contain valid JSON." }); }
  }
  for (const name of ["RPILL_CONTRACT_EXECUTION_MODULE","RPILL_CHAIN_PROJECTOR_MODULE","RPILL_SOCIAL_VERIFICATION_MODULE"] as const) {
    if (has(name) && !isSafeConfiguredModulePath(value(name))) issues.push({ code: `unsafe_${name.toLowerCase()}`, severity: "blocker", message: `${name} must be an absolute path or a safe project-relative path.` });
  }
  if (!has("NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID")) {
    issues.push({ code: "walletconnect_not_configured", severity: "warning", message: "WalletConnect is not configured; browsers without an injected EVM wallet will not be able to connect." });
  }
  return issues;
}

export function isProductionReadyEnvironment(): boolean {
  return !getProductionReadinessIssues().some(issue => issue.severity === "blocker");
}
