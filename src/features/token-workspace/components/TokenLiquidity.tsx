import { Card, Metric } from "@/components/ui";
import { formatTokenEth, formatTokenNumber } from "../format";
import type { TokenWorkspaceData } from "../types";

export function TokenLiquidity({ token }: { token: TokenWorkspaceData }) {
  return (
    <Card className="p-3 sm:p-4" data-testid="token-liquidity">
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-text-primary">Liquidity</h3>
        <p className="mt-1 text-[0.6875rem] text-text-muted">Graduation and TOKEN/WETH opening-liquidity readiness.</p>
      </div>

      <div className="mt-3 grid min-w-0 grid-cols-3 gap-2">
        <Metric className="p-2.5" label="DEX token reserve" value={formatTokenNumber(token.liquidity.dexTokenReserve)} />
        <Metric className="p-2.5" label="Net curve ETH" value={formatTokenEth(token.liquidity.netCurveEth)} />
        <Metric className="p-2.5" label="Migration status" value={token.liquidity.migrationStatus} />
      </div>

      <dl className="mt-3 divide-y divide-border rounded-control border border-border bg-background-raised px-3">
        <div className="grid min-w-0 gap-1 py-2.5 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)] sm:gap-4">
          <dt className="text-xs text-text-muted">Opening liquidity</dt>
          <dd className="min-w-0 break-words text-sm text-text-secondary">{token.liquidity.openingLiquidity}</dd>
        </div>
        <div className="grid min-w-0 gap-1 py-2.5 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)] sm:gap-4">
          <dt className="text-xs text-text-muted">Reserve reconciliation</dt>
          <dd className="min-w-0 break-words text-sm text-text-secondary">{token.liquidity.reserveReconciliation}</dd>
        </div>
        <div className="grid min-w-0 gap-1 py-2.5 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)] sm:gap-4">
          <dt className="text-xs text-text-muted">Liquidity lock</dt>
          <dd className="min-w-0 break-words text-sm text-text-secondary">{token.liquidity.lockStatus}</dd>
        </div>
      </dl>
    </Card>
  );
}
