export type AdminSection =
  | "dashboard"
  | "launches"
  | "tokens"
  | "users"
  | "finance"
  | "rewards"
  | "moderation"
  | "transactions"
  | "security"
  | "health"
  | "team"
  | "audit";

export type AdminRisk = "low" | "medium" | "high" | "critical";
export type AdminStatus = "pending" | "approved" | "rejected" | "active" | "paused" | "resolved" | "healthy" | "degraded" | "offline";
export type AdminIntegrationMode = "production";

export interface AdminAuthorizationState {
  authorized: boolean;
  mode: AdminIntegrationMode;
  subject?: string;
  reason?: string;
}

export interface AdminKpi {
  label: string;
  value: string;
  detail: string;
  tone?: "neutral" | "success" | "warning" | "danger";
}

export interface LaunchRequest {
  id: string;
  token: string;
  symbol: string;
  creator: string;
  chain: string;
  risk: AdminRisk;
  status: "pending" | "approved" | "rejected";
  submittedAt: string;
}

export interface ManagedToken {
  id: string;
  name: string;
  symbol: string;
  chain: string;
  creator: string;
  status: "active" | "paused";
  risk: AdminRisk;
  marketCapUsd: number;
}

export interface AdminUser {
  id: string;
  label: string;
  wallet: string;
  role: "user" | "creator" | "moderator";
  status: "active" | "paused";
  createdTokens: number;
}

export interface TreasuryVault {
  id: string;
  label: string;
  asset: string;
  balance: string;
  purpose: string;
  status: "healthy" | "degraded";
}

export interface RewardsAdminState {
  season: string;
  phase: string;
  pool: string;
  pointsIssued: string;
  claimsStatus: "closed" | "scheduled" | "open";
}

export interface ModerationReport {
  id: string;
  room: string;
  reporter: string;
  reason: string;
  risk: AdminRisk;
  status: "pending" | "resolved";
  submittedAt: string;
}

export interface AdminTransaction {
  id: string;
  kind: "buy" | "sell" | "launch" | "claim" | "treasury";
  wallet: string;
  asset: string;
  amount: string;
  chain: string;
  status: "pending" | "confirmed" | "failed";
  timestamp: string;
}

export interface SecuritySignal {
  id: string;
  title: string;
  detail: string;
  risk: AdminRisk;
  status: "open" | "resolved";
}

export interface ServiceHealth {
  id: string;
  service: string;
  status: "healthy" | "degraded" | "offline";
  latencyMs?: number;
  detail: string;
}

export interface TeamMember {
  id: string;
  name: string;
  wallet: string;
  role: "owner" | "admin" | "moderator" | "analyst";
  permissions: string[];
  status: "active" | "paused";
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  result: "allowed" | "blocked" | "completed";
  timestamp: string;
}

export interface AdminSnapshot {
  integrationMode: AdminIntegrationMode;
  generatedAt: string;
  kpis: AdminKpi[];
  launchRequests: LaunchRequest[];
  tokens: ManagedToken[];
  users: AdminUser[];
  treasury: TreasuryVault[];
  rewards: RewardsAdminState;
  moderation: ModerationReport[];
  transactions: AdminTransaction[];
  security: SecuritySignal[];
  health: ServiceHealth[];
  team: TeamMember[];
  audit: AuditLogEntry[];
}
