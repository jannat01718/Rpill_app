"use client";

import { useMemo, useState } from "react";
import { EmptyState, SearchField } from "@/components/ui";
import { filterCommunityRooms } from "../communityQuery";
import type { CommunityFilter, CommunityRoom } from "../types";
import { CommunityFilters } from "./CommunityFilters";
import { RoomCard } from "./RoomCard";

export function CommunityDirectory({ rooms }: { rooms: readonly CommunityRoom[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<CommunityFilter>("trending");
  const filtered = useMemo(() => filterCommunityRooms(rooms, query, filter), [rooms, query, filter]);

  return (
    <section className="grid min-w-0 gap-4" aria-labelledby="room-directory-title">
      <div className="rp-panel grid min-w-0 gap-3 p-3 lg:grid-cols-[minmax(16rem,0.92fr)_minmax(0,1.08fr)] lg:items-end">
        <SearchField
          label="Search rooms"
          placeholder="Search token, ticker or creator…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <CommunityFilters value={filter} onChange={setFilter} />
      </div>

      <div className="flex min-w-0 items-end justify-between gap-3 px-0.5">
        <div>
          <h2 id="room-directory-title" className="text-[1.0625rem] font-semibold tracking-[-0.025em] text-text-primary">Token rooms</h2>
          <p className="mt-1 text-[0.625rem] text-text-muted">Market discussion, creator updates and indexed activity; open rooms refresh every 5 seconds.</p>
        </div>
        <span className="shrink-0 font-mono text-[0.625rem] text-text-muted">{filtered.length} shown</span>
      </div>

      {filtered.length ? (
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          {filtered.map((room) => <RoomCard key={room.symbol} room={room} />)}
        </div>
      ) : (
        <EmptyState title="No matching rooms" description="Try another search or community filter." />
      )}
    </section>
  );
}
