import { Card, Metric } from "@/components/ui";
import { formatMarketUsd } from "@/features/market/format";
import { formatTokenEth, formatTokenNumber } from "../format";
import type { TokenWorkspaceData } from "../types";

export function TokenCurve({ token }: { token: TokenWorkspaceData }) {
  return (
    <Card className="p-3 sm:p-4" data-testid="token-curve">
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-text-primary">Bonding curve</h3>
          <p className="mt-1 text-[0.6875rem] text-text-muted">Virtual-reserve constant-product model from the verified product specification.</p>
        </div>
        <span className="rounded-control border border-primary/30 bg-primary/10 px-3 py-2 font-mono text-xs font-semibold text-primary">x × y = k</span>
      </div>

      <div className="mt-3 grid min-w-0 grid-cols-2 gap-2 lg:grid-cols-4">
        <Metric className="p-2.5" label="Current price" value={formatMarketUsd(token.curve.currentPriceUsd)} />
        <Metric className="p-2.5" label="Net curve ETH" value={formatTokenEth(token.curve.currentNetEthReserve)} />
        <Metric className="p-2.5" label="Graduation target" value={formatTokenEth(token.curve.graduationTargetEth)} />
        <Metric className="p-2.5" label="Inventory remaining" value={`${token.curve.curveInventoryRemainingPercent.toFixed(0)}%`} />
      </div>

      <dl className="mt-3 grid min-w-0 grid-cols-2 gap-2">
        <div className="min-w-0 rounded-control border border-border bg-background-raised p-2.5">
          <dt className="text-xs text-text-muted">Virtual token reserve</dt>
          <dd className="mt-1 break-words text-sm font-semibold tabular-nums text-text-primary">{formatTokenNumber(token.curve.virtualTokenReserve)}</dd>
        </div>
        <div className="min-w-0 rounded-control border border-border bg-background-raised p-2.5">
          <dt className="text-xs text-text-muted">Virtual ETH reserve</dt>
          <dd className="mt-1 break-words text-sm font-semibold tabular-nums text-text-primary">{formatTokenEth(token.curve.virtualEthReserve)}</dd>
        </div>
        <div className="min-w-0 rounded-control border border-border bg-background-raised p-2.5">
          <dt className="text-xs text-text-muted">Invariant k</dt>
          <dd className="mt-1 break-all text-sm font-semibold tabular-nums text-text-primary">{formatTokenNumber(token.curve.invariant)}</dd>
        </div>
        <div className="min-w-0 rounded-control border border-border bg-background-raised p-2.5">
          <dt className="text-xs text-text-muted">Oracle snapshot</dt>
          <dd className="mt-1 break-words text-sm font-semibold text-text-primary">{token.curve.oracleSnapshot}</dd>
        </div>
      </dl>

      <div className="mt-2 rounded-control border border-border bg-background-raised p-2.5">
        <p className="text-xs text-text-muted">Migration trigger</p>
        <p className="mt-1 break-words text-sm text-text-secondary">{token.curve.migrationTrigger}</p>
      </div>
    </Card>
  );
}
