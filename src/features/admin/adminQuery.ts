import type { AdminRisk, AuditLogEntry, LaunchRequest, ModerationReport } from "./types";

export function filterLaunchRequests(items: LaunchRequest[], search: string, risk: "all" | AdminRisk) {
  const q = search.trim().toLowerCase();
  return items.filter((item) => {
    const matchesSearch = !q || `${item.token} ${item.symbol} ${item.creator} ${item.chain} ${item.status}`.toLowerCase().includes(q);
    const matchesRisk = risk === "all" || item.risk === risk;
    return matchesSearch && matchesRisk;
  });
}

export function filterModerationReports(items: ModerationReport[], search: string, status: "all" | "pending" | "resolved") {
  const q = search.trim().toLowerCase();
  return items.filter((item) => {
    const matchesSearch = !q || `${item.room} ${item.reporter} ${item.reason} ${item.risk}`.toLowerCase().includes(q);
    const matchesStatus = status === "all" || item.status === status;
    return matchesSearch && matchesStatus;
  });
}

export function filterAuditLog(items: AuditLogEntry[], search: string) {
  const q = search.trim().toLowerCase();
  return !q ? items : items.filter((item) => `${item.actor} ${item.action} ${item.target} ${item.result}`.toLowerCase().includes(q));
}
