import type { ActivityEvent, ActivityFilter } from "./types";

export interface ActivityQuery {
  search: string;
  filter: ActivityFilter;
}

export function queryActivity(events: readonly ActivityEvent[], query: ActivityQuery): ActivityEvent[] {
  const needle = query.search.trim().toLowerCase();
  return events.filter((event) => {
    const typeMatches = query.filter === "all" || event.type === query.filter;
    if (!typeMatches) return false;
    if (!needle) return true;
    return [event.title, event.detail, event.wallet, event.tokenSymbol ?? "", event.network, event.type]
      .join(" ")
      .toLowerCase()
      .includes(needle);
  });
}

export function summarizeActivity(events: readonly ActivityEvent[]) {
  return {
    visibleEvents: events.length,
    buysAndLaunches: events.filter((event) => event.type === "buy" || event.type === "launch").length,
    rewards: events.filter((event) => event.type === "reward").length,
  };
}
