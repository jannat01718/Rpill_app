"use client";
import { useMemo,useState } from "react";
import { Badge, Card, SearchField } from "@/components/ui";
import { filterAuditLog } from "../adminQuery";
import type { AuditLogEntry } from "../types";
import { formatAdminTime } from "../format";
export function AuditLog({items}:{items:AuditLogEntry[]}){const[search,setSearch]=useState("");const filtered=useMemo(()=>filterAuditLog(items,search),[items,search]);return <Card className="p-4 sm:p-5"><SearchField label="Search audit history" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Actor, action, target or result" /><div className="mt-4 grid gap-3">{filtered.map(item=><div key={item.id} className="rounded-control border border-border bg-background-raised p-3"><div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="text-sm font-semibold text-text-primary">{item.action}</p><p className="mt-1 text-xs text-text-secondary">{item.actor} → {item.target}</p></div><div className="flex flex-wrap items-center gap-2"><Badge tone={item.result==="blocked"?"danger":item.result==="completed"?"success":"warning"}>{item.result}</Badge><span className="text-xs text-text-muted">{formatAdminTime(item.timestamp)}</span></div></div></div>)}</div></Card>}
