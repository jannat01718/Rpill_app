"use client";

import { useMemo, useState } from "react";
import { Badge, Button, Card, EmptyState, SearchField } from "@/components/ui";
import { queryActivity, summarizeActivity } from "../activityQuery";
import type { ActivityFilter, ActivitySnapshot } from "../types";
import { ActivityEventCard } from "./ActivityEventCard";
import { ActivitySummary } from "./ActivitySummary";
import { activityDataAdapter } from "../adapters/ActivityDataAdapter";

const filters: readonly { value: ActivityFilter; label: string }[] = [
  { value: "all", label: "All" }, { value: "buy", label: "Buys" }, { value: "sell", label: "Sells" }, { value: "launch", label: "Launches" }, { value: "reward", label: "Rewards" },
];

export function ActivityHub({ snapshot }: { snapshot: ActivitySnapshot }) {
  const [source,setSource]=useState(snapshot);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ActivityFilter>("all");
  const [refreshing,setRefreshing]=useState(false);const[error,setError]=useState<string|null>(null);
  const events = useMemo(() => queryActivity(source.events, { search, filter }), [source.events, search, filter]);
  const summary = useMemo(() => summarizeActivity(events), [events]);

  return (
    <div className="grid min-w-0 gap-4" data-testid="activity-hub">
      <ActivitySummary paused={false} {...summary} />
      <Card className="min-w-0 p-3 sm:p-4">
        <div className="grid min-w-0 gap-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="min-w-0 flex-1"><SearchField label="Search event, wallet or token" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="NOVA, 0x4c70… or Rewards" /></div>
          <Button variant="secondary" loading={refreshing} onClick={()=>void(async()=>{setRefreshing(true);setError(null);try{setSource(await activityDataAdapter.getSnapshot());}catch(value){setError(value instanceof Error?value.message:"Activity refresh failed.");}finally{setRefreshing(false);}})()}>Refresh activity</Button>
        </div>
        <div className="mt-3 grid min-w-0 grid-cols-5 gap-1.5" aria-label="Activity filters">
          {filters.map((item) => <Button key={item.value} className="min-w-0 px-2" size="compact" variant={filter === item.value ? "primary" : "ghost"} onClick={() => setFilter(item.value)} aria-pressed={filter === item.value}>{item.label}</Button>)}
        </div>
      </Card>
      {error?<p className="text-xs text-danger" role="alert">{error}</p>:null}<div className="rp-panel grid min-w-0 gap-0 overflow-hidden [&>*]:rounded-none [&>*]:border-x-0 [&>*]:border-t-0 [&>*]:shadow-none" aria-live="polite" aria-busy={refreshing || undefined}>
        {events.length ? events.map((event) => <ActivityEventCard key={event.id} event={event} />) : <EmptyState title="No activity matches" description="Change the filter or search query." />}
      </div>
    </div>
  );
}
