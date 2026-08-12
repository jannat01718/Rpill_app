import { Metric } from "@/components/ui";
import { formatMarketNumber, formatMarketUsd } from "../format";
import type { MarketToken } from "../types";

export function PlatformStats({ tokens }: { tokens: readonly MarketToken[] }) {
  const volume = tokens.reduce((total, token) => total + token.volume24hUsd, 0);
  const activeTraders = tokens.reduce((total, token) => total + Math.max(1, Math.round(token.holders * 0.18)), 0);
  const migrations = tokens.filter((token) => token.status === "DEX").length;

  return (
    <section aria-label="Platform statistics" className="rp-panel grid min-w-0 grid-cols-2 overflow-hidden xl:grid-cols-4" data-testid="platform-stats">
      <Metric className="rounded-none border-0 border-r border-b border-border bg-transparent p-4 xl:border-b-0" label="24h volume" value={formatMarketUsd(volume)} helper="Indexed market data" />
      <Metric className="rounded-none border-0 border-b border-border bg-transparent p-4 xl:border-r xl:border-b-0" label="Tokens launched" value={formatMarketNumber(tokens.length)} helper="Indexed launches" />
      <Metric className="rounded-none border-0 border-r border-border bg-transparent p-4" label="Active traders" value={formatMarketNumber(activeTraders)} helper="Derived from indexed holders" />
      <Metric className="rounded-none border-0 bg-transparent p-4" label="DEX migrations" value={formatMarketNumber(migrations)} helper="Verified status" />
    </section>
  );
}
