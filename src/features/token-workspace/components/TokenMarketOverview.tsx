import { Badge, Card } from "@/components/ui";
import { supportedNetworks } from "@/config/networks";
import { formatMarketChange, formatMarketUsd } from "@/features/market/format";
import type { TokenWorkspaceData } from "../types";

export function TokenMarketOverview({ token }: { token: TokenWorkspaceData }) {
  const network = supportedNetworks.find((item) => item.id === token.market.networkId);
  const positive = token.market.change24h >= 0;

  return (
    <Card className="p-3 sm:p-4" data-testid="token-market-overview">
      <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-text-muted">Market price</p>
          <div className="mt-1 flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
            <strong className="min-w-0 break-all text-2xl font-bold tabular-nums text-text-primary sm:text-3xl">
              {formatMarketUsd(token.market.priceUsd)}
            </strong>
            <span className={`text-sm font-semibold tabular-nums ${positive ? "text-success" : "text-danger"}`}>
              {formatMarketChange(token.market.change24h)} 24h
            </span>
          </div>
        </div>
        <div className="flex min-w-0 flex-wrap gap-2">
          <Badge tone="primary">{network?.name ?? token.market.networkId}</Badge>
          <Badge>{token.market.status === "DEX" ? "DEX market" : "Bonding curve"}</Badge>
        </div>
      </div>
    </Card>
  );
}
