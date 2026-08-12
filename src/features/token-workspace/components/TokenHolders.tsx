import { Card, Metric, Progress } from "@/components/ui";
import { formatMarketNumber } from "@/features/market/format";
import type { TokenWorkspaceData } from "../types";

export function TokenHolders({ token }: { token: TokenWorkspaceData }) {
  return (
    <Card className="p-3 sm:p-4" data-testid="token-holders">
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-text-primary">Holders</h3>
        <p className="mt-1 text-[0.6875rem] text-text-muted">Holder and curve-inventory snapshot from the token data adapter.</p>
      </div>
      <div className="mt-3 grid min-w-0 grid-cols-3 gap-2">
        <Metric className="p-2.5" label="Reported holders" value={formatMarketNumber(token.holders.reportedHolders)} />
        <Metric className="p-2.5" label="Max-wallet policy" value={token.holders.maxWalletPolicy} />
        <Metric className="p-2.5" label="Curve inventory sold" value={`${token.holders.curveInventorySoldPercent.toFixed(0)}%`} />
      </div>
      <div className="mt-3 min-w-0 rounded-control border border-border bg-background-raised p-2.5">
        <div className="mb-2 flex min-w-0 items-center justify-between gap-3 text-xs">
          <span className="text-text-muted">Public curve inventory sold</span>
          <strong className="shrink-0 tabular-nums text-text-primary">{token.holders.curveInventorySoldPercent.toFixed(0)}%</strong>
        </div>
        <Progress value={token.holders.curveInventorySoldPercent} label="Curve inventory sold" />
      </div>
    </Card>
  );
}
