import type { MarketFiltersState, MarketToken } from "./types";

function normalized(value: string) {
  return value.trim().toLocaleLowerCase();
}

export function matchesMarketSearch(token: MarketToken, query: string) {
  const needle = normalized(query);
  if (!needle) return true;
  return [token.name, token.symbol, token.creator, ...token.tags]
    .join(" ")
    .toLocaleLowerCase()
    .includes(needle);
}

export function tokenMatchesTab(token: MarketToken, tab: MarketFiltersState["tab"]) {
  if (tab === "new") return token.status === "New";
  if (tab === "near-migration") return token.curveProgress >= 70 && token.status !== "DEX";
  if (tab === "verified") return token.status === "DEX" || token.verified === true;
  return true;
}

export function filterAndSortMarketTokens(
  tokens: readonly MarketToken[],
  filters: MarketFiltersState,
): MarketToken[] {
  const filtered = tokens.filter((token) => {
    if (!matchesMarketSearch(token, filters.query)) return false;
    if (filters.network !== "all" && token.networkId !== filters.network) return false;
    if (filters.status !== "all" && token.status !== filters.status) return false;
    if (!tokenMatchesTab(token, filters.tab)) return false;
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filters.sort === "cap") return b.marketCapUsd - a.marketCapUsd;
    if (filters.sort === "volume") return b.volume24hUsd - a.volume24hUsd;
    if (filters.sort === "progress") return b.curveProgress - a.curveProgress;
    return b.change24h - a.change24h;
  });
}
