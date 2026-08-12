import Link from "next/link";
import { Card, ServiceUnavailable } from "@/components/ui";
import { TradePanel, buildTradePanelContext, type TradeSide } from "@/features/trading";
import { RpillApiClientError } from "@/lib/api/rpillApiClient";
import { tokenWorkspaceDataAdapter } from "../adapters/TokenWorkspaceDataAdapter";
import { TokenHeader } from "./TokenHeader";
import { TokenMarketOverview } from "./TokenMarketOverview";
import { TokenWorkspaceView } from "./TokenWorkspaceView";

export async function TokenWorkspacePage({ symbol, initialTradeSide = "buy" }: { symbol: string; initialTradeSide?: TradeSide }) {
  let token;
  try {
    token = await tokenWorkspaceDataAdapter.getTokenWorkspace(symbol);
  } catch (error) {
    if (!(error instanceof RpillApiClientError)) throw error;
    return <ServiceUnavailable title="Token workspace is unavailable" />;
  }

  if (!token) {
    return (
      <div className="min-w-0">
        <Card className="p-5 sm:p-6">
          <p className="rp-eyebrow">Token workspace</p>
          <h1 className="mt-2 text-xl font-bold text-text-primary">Token not found</h1>
          <p className="mt-2 text-sm text-text-secondary">No token workspace data is available for “{symbol}”.</p>
          <Link href="/market" className="rp-control mt-4 inline-flex min-h-11 items-center px-4 text-[0.75rem] font-semibold">Back to Market</Link>
        </Card>
      </div>
    );
  }

  const tradingContext = buildTradePanelContext(token);

  return (
    <div className="min-w-0" data-testid="token-workspace-page">
      <div className="grid min-w-0 gap-3">
        <TokenHeader token={token} />
        <div className="grid min-w-0 gap-3 xl:grid-cols-[minmax(0,1fr)_21.25rem] xl:items-start" data-testid="token-trading-layout">
          <div className="grid min-w-0 gap-3" data-testid="token-main-column">
            <TokenMarketOverview token={token} />
            <TokenWorkspaceView token={token} />
          </div>
          <div className="min-w-0 xl:sticky xl:top-[5.25rem]">
            <TradePanel context={tradingContext} initialSide={initialTradeSide} />
          </div>
        </div>
      </div>
    </div>
  );
}
