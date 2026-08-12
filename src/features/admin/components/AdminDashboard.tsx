import { AddressCopy, Badge, Card } from "@/components/ui";
import type { AdminKpi, LaunchRequest, ModerationReport, ServiceHealth } from "../types";
import { formatAdminTime } from "../format";

const badgeTone = (tone?: AdminKpi["tone"]) => tone === "danger" ? "danger" : tone === "warning" ? "warning" : tone === "success" ? "success" : "neutral";

export function AdminDashboard({ kpis, launches, reports, health }: { kpis: AdminKpi[]; launches: LaunchRequest[]; reports: ModerationReport[]; health: ServiceHealth[] }) {
  return (
    <div className="grid min-w-0 gap-4">
      <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((item) => <Card key={item.label} className="p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-xs font-medium text-text-secondary">{item.label}</p><p className="mt-2 text-[1.35rem] font-semibold tracking-[-0.04em] text-text-primary">{item.value}</p><p className="mt-1 text-xs text-text-muted">{item.detail}</p></div><Badge tone={badgeTone(item.tone)}>{item.tone ?? "info"}</Badge></div></Card>)}
      </div>
      <div className="grid min-w-0 gap-4 xl:grid-cols-2">
        <Card className="p-4"><h3 className="text-base font-semibold text-text-primary">Priority launch reviews</h3><div className="mt-4 grid gap-3">{launches.slice(0,3).map((item)=><div key={item.id} className="rounded-control border border-border bg-[#0d0e10] p-3"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold text-text-primary">{item.token} <span className="text-text-muted">${item.symbol}</span></p><Badge tone={item.risk === "high" || item.risk === "critical" ? "danger" : item.risk === "medium" ? "warning" : "success"}>{item.risk} risk</Badge></div><div className="mt-1 flex flex-wrap items-center gap-1.5"><AddressCopy value={item.creator} /><span className="text-xs text-text-secondary">· {item.chain} · {formatAdminTime(item.submittedAt)}</span></div></div>)}</div></Card>
        <Card className="p-4"><h3 className="text-base font-semibold text-text-primary">Operations watchlist</h3><div className="mt-4 grid gap-3"><div className="rounded-control border border-border bg-[#0d0e10] p-3"><p className="text-sm font-semibold text-text-primary">Moderation queue</p><p className="mt-1 text-xs text-text-secondary">{reports.filter((item)=>item.status === "pending").length} reports remain open.</p></div><div className="rounded-control border border-border bg-[#0d0e10] p-3"><p className="text-sm font-semibold text-text-primary">Service health</p><p className="mt-1 text-xs text-text-secondary">{health.filter((item)=>item.status === "healthy").length}/{health.length} services currently healthy in the latest operations snapshot.</p></div></div></Card>
      </div>
    </div>
  );
}
