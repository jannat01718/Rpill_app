"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SearchField, Select } from "@/components/ui";
import { supportedNetworks } from "@/config/networks";
import { filterAndSortMarketTokens } from "../marketQuery";
import type { MarketFiltersState, MarketSort, MarketTab, MarketToken, MarketTokenStatus } from "../types";
import { TokenGrid } from "./TokenGrid";

const tabs: readonly { value: MarketTab; label: string }[] = [
  { value: "trending", label: "Trending" },
  { value: "new", label: "New" },
  { value: "near-migration", label: "Near migration" },
  { value: "verified", label: "Verified" },
] as const;

const statuses: readonly MarketTokenStatus[] = ["New", "Live", "Graduating", "Migrating", "DEX"] as const;

export function MarketBrowser({ tokens }: { tokens: readonly MarketToken[] }) {
  const [filters, setFilters] = useState<MarketFiltersState>({
    query: "",
    network: "all",
    status: "all",
    tab: "trending",
    sort: "trending",
  });

  const results = useMemo(() => filterAndSortMarketTokens(tokens, filters), [filters, tokens]);

  return (
    <section id="live-launches" className="min-w-0 scroll-mt-6" aria-labelledby="live-launches-title">
      <div className="min-w-0">
        <h2 id="live-launches-title" className="text-[1.375rem] font-semibold tracking-[-0.04em] text-text-primary sm:text-[1.625rem]">Live launches</h2>
        <p className="mt-2 max-w-2xl text-[0.6875rem] leading-5 text-text-muted sm:text-[0.75rem]">Compact cards with the key market signal visible at a glance.</p>
      </div>

      <div className="mt-4 grid w-full min-w-0 grid-cols-4 gap-1 rounded-[0.8rem] border border-border bg-background-raised p-1" role="group" aria-label="Market view">
        {tabs.map((tab) => {
          const active = filters.tab === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={active}
              onClick={() => setFilters((current) => ({ ...current, tab: tab.value }))}
              className={`min-h-10 min-w-0 rounded-[0.62rem] border px-1.5 text-[0.625rem] font-medium transition-colors sm:px-3 sm:text-[0.6875rem] ${
                active
                  ? "border-primary/25 bg-primary/10 text-secondary"
                  : "border-transparent text-text-muted hover:bg-white/[0.025] hover:text-text-primary"
              }`}
            >
              <span className="block truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 min-w-0 rounded-[1rem] border border-border bg-[linear-gradient(180deg,var(--rp-color-surface),var(--rp-color-background-raised))] p-3" data-testid="market-filters">
        <SearchField
          id="market-search"
          className="scroll-mt-24"
          label=""
          aria-label="Search launches"
          placeholder="Search token, ticker or creator..."
          value={filters.query}
          onChange={(event) => setFilters((current) => ({ ...current, query: event.target.value }))}
        />
        <div className="mt-2.5 grid min-w-0 grid-cols-3 gap-2">
          <Select
            label=""
            aria-label="Network"
            value={filters.network}
            onChange={(event) => setFilters((current) => ({ ...current, network: event.target.value as MarketFiltersState["network"] }))}
          >
            <option value="all">All networks</option>
            {supportedNetworks.map((network) => <option key={network.id} value={network.id}>{network.name}</option>)}
          </Select>
          <Select
            label=""
            aria-label="Status"
            value={filters.status}
            onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value as MarketFiltersState["status"] }))}
          >
            <option value="all">All statuses</option>
            {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </Select>
          <Select
            label=""
            aria-label="Sort"
            value={filters.sort}
            onChange={(event) => setFilters((current) => ({ ...current, sort: event.target.value as MarketSort }))}
          >
            <option value="trending">Trending</option>
            <option value="cap">Market cap</option>
            <option value="volume">Volume</option>
            <option value="progress">Curve progress</option>
          </Select>
        </div>
      </div>

      <div className="my-3 flex min-w-0 items-center justify-between gap-3 font-mono text-[0.625rem] text-text-muted">
        <span className="truncate" aria-live="polite" data-testid="market-result-count">
          {results.length} result{results.length === 1 ? "" : "s"} · market data streaming
        </span>
        <Link href="/activity" className="shrink-0 font-semibold text-secondary transition-colors hover:text-text-primary">
          Open live activity <span aria-hidden="true" className="ml-1">→</span>
        </Link>
      </div>

      <TokenGrid tokens={results} />
    </section>
  );
}
