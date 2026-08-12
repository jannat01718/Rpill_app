import { Metric } from "@/components/ui";
import { formatMarketNumber, formatMarketUsd } from "@/features/market/format";
import type { TokenWorkspaceData } from "../types";

export function TokenOverviewMetrics({ token }: { token: TokenWorkspaceData }) {
  return (
    <div className="grid min-w-0 grid-cols-2 gap-3 lg:grid-cols-4" data-testid="token-overview-metrics">
      <Metric label="Market cap" value={formatMarketUsd(token.market.marketCapUsd)} helper="Indexed snapshot" />
      <Metric label="24h volume" value={formatMarketUsd(token.market.volume24hUsd)} helper="Indexed snapshot" />
      <Metric label="Holders" value={formatMarketNumber(token.market.holders)} helper="Reported holder count" />
      <Metric label="Curve progress" value={`${token.market.curveProgress}%`} helper={token.market.status === "DEX" ? "DEX migrated" : "Toward graduation"} />
    </div>
  );
}
