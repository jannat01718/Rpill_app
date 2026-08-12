"use client";
import { useMemo, useState } from "react";
import { AddressCopy, Badge, Button, Card, SearchField, Select } from "@/components/ui";
import { filterLaunchRequests } from "../adminQuery";
import type { AdminRisk, LaunchRequest } from "../types";
import { formatAdminTime } from "../format";

export function LaunchRequests({ items, onAction }: { items: LaunchRequest[]; onAction: (action: string, target: string) => void }) {
  const [search,setSearch]=useState(""); const [risk,setRisk]=useState<"all"|AdminRisk>("all");
  const filtered=useMemo(()=>filterLaunchRequests(items,search,risk),[items,search,risk]);
  return <Card className="p-4 sm:p-5"><div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-end"><div className="min-w-0 flex-1"><SearchField label="Search launch requests" value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Token, ticker, creator or chain" /></div><div className="w-full lg:w-52"><Select label="Risk" value={risk} onChange={(e)=>setRisk(e.target.value as "all"|AdminRisk)}><option value="all">All risk levels</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option></Select></div></div><div className="mt-4 grid gap-3">{filtered.map((item)=><div key={item.id} className="rounded-control border border-border bg-background-raised p-3 sm:p-4"><div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><p className="text-sm font-semibold text-text-primary">{item.token} <span className="text-text-muted">${item.symbol}</span></p><Badge tone={item.risk === "high" || item.risk === "critical" ? "danger" : item.risk === "medium" ? "warning" : "success"}>{item.risk}</Badge><Badge>{item.status}</Badge></div><div className="mt-1 flex flex-wrap items-center gap-1.5"><AddressCopy value={item.creator} /><span className="text-xs text-text-secondary">· {item.chain} · {formatAdminTime(item.submittedAt)}</span></div></div><div className="flex flex-wrap gap-2"><Button size="compact" variant="secondary" onClick={()=>onAction("approve.launch",item.id)}>Approve</Button><Button size="compact" variant="danger" onClick={()=>onAction("reject.launch",item.id)}>Reject</Button></div></div></div>)}</div></Card>;
}
