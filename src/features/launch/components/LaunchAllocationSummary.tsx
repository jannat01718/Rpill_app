import { Card } from "@/components/ui";
import type { LaunchAllocation } from "@/domain/launchAllocation";
import { formatLaunchNumber, formatLaunchPercent } from "../format";

function AllocationRow({ label, percent, tokens }: { label: string; percent: number; tokens: number }) {
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-3 border-b border-border py-2.5 last:border-b-0">
      <span className="min-w-0 text-xs text-text-secondary">{label}</span>
      <span className="min-w-0 text-right text-xs font-semibold text-text-primary">
        {formatLaunchPercent(percent)} · {formatLaunchNumber(tokens, 0)}
      </span>
    </div>
  );
}

export function LaunchAllocationSummary({ allocation }: { allocation: LaunchAllocation }) {
  return (
    <Card className="min-w-0 p-4">
      <div className="flex min-w-0 items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-text-primary">Token allocation</p>
          <p className="mt-1 text-xs text-text-muted">Fixed supply: {formatLaunchNumber(allocation.totalSupply, 0)} tokens</p>
        </div>
        <span className="shrink-0 text-xs font-semibold text-success">{formatLaunchPercent(allocation.totalAllocationPercent)} total</span>
      </div>
      <div className="mt-3">
        <AllocationRow label="Public bonding curve" percent={allocation.curveAllocationPercent} tokens={allocation.curveAllocationTokens} />
        <AllocationRow label="DEX liquidity reserve" percent={allocation.dexLiquidityAllocationPercent} tokens={allocation.dexLiquidityTokens} />
        <AllocationRow label="Creator allocation" percent={allocation.creatorAllocationPercent} tokens={allocation.creatorAllocationTokens} />
      </div>
      {allocation.creatorAllocationTokens > 0 ? (
        <div className="mt-3 grid min-w-0 gap-2 rounded-control border border-border bg-background-raised p-3 sm:grid-cols-2">
          <div className="min-w-0">
            <p className="text-xs text-text-muted">Immediate unlock · 20%</p>
            <p className="mt-1 break-words text-sm font-semibold text-text-primary">{formatLaunchNumber(allocation.creatorImmediateTokens, 0)} tokens</p>
          </div>
          <div className="min-w-0">
            <p className="text-xs text-text-muted">Linear vest · 80% / 60 days</p>
            <p className="mt-1 break-words text-sm font-semibold text-text-primary">{formatLaunchNumber(allocation.creatorVestedTokens, 0)} tokens</p>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
