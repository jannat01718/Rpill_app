"use client";

import { useMemo, useState } from "react";
import { Badge, Button, Card, EmptyState, SearchField, Select } from "@/components/ui";
import { leaderboardDataAdapter } from "../adapters/LeaderboardDataAdapter";
import { queryLeaderboard, summarizeLeaderboard } from "../leaderboardQuery";
import type { LeaderboardParticipant, LeaderboardSnapshot, LeaderboardSort } from "../types";
import { LeaderboardCards } from "./LeaderboardCards";
import { LeaderboardSummary } from "./LeaderboardSummary";
import { LeaderboardTable } from "./LeaderboardTable";

export function LeaderboardHub({ snapshot }: { snapshot: LeaderboardSnapshot }) {
  const [participants, setParticipants] = useState<readonly LeaderboardParticipant[]>(snapshot.participants);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<LeaderboardSort>("overall");
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError,setRefreshError]=useState<string|null>(null);
  const rows = useMemo(() => queryLeaderboard(participants, search, sort), [participants, search, sort]);
  const summary = useMemo(() => summarizeLeaderboard(participants), [participants]);

  async function refresh() {
    setRefreshing(true);setRefreshError(null);
    try { const next = await leaderboardDataAdapter.getSnapshot(); setParticipants(next.participants); }
    catch(value){setRefreshError(value instanceof Error?value.message:"Leaderboard refresh failed.");}
    finally { setRefreshing(false); }
  }

  return <div className="grid min-w-0 gap-4" data-testid="leaderboard-hub"><LeaderboardSummary {...summary} /><Card className="min-w-0 p-3 sm:p-4"><div className="grid min-w-0 gap-3 lg:grid-cols-[minmax(0,1fr)_14rem_auto] lg:items-end"><SearchField label="Search participant or wallet" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="NovaWhale or 0x4c70…" /><Select label="Sort rankings" value={sort} onChange={(event) => setSort(event.target.value as LeaderboardSort)}><option value="overall">Overall score</option><option value="volume">Trading volume</option><option value="launches">Launches</option><option value="points">Points</option></Select><Button variant="secondary" loading={refreshing} onClick={refresh}>Refresh Rankings</Button></div>{refreshError?<p className="mt-2 text-xs text-danger" role="alert">{refreshError}</p>:null}</Card>{rows.length ? <><LeaderboardCards rows={rows} /><LeaderboardTable rows={rows} /></> : <EmptyState title="No participant found" description="Try another participant name or wallet." />}</div>;
}
