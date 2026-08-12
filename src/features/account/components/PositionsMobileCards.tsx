import Link from "next/link";
import { Badge, Card } from "@/components/ui";
import { formatAccountNumber, formatAccountPercent, formatAccountUsd } from "../format";
import type { AccountPositionView } from "../types";

export function PositionsMobileCards({ positions }: { positions: readonly AccountPositionView[] }) {
  return (
    <div className="grid min-w-0 gap-3 xl:hidden" data-testid="positions-mobile-cards">
      {positions.map((position) => (
        <Card key={position.id} className="min-w-0 p-4" data-testid={`position-card-${position.symbol}`}>
          <div className="flex min-w-0 items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-control bg-[#0d0e10] font-semibold text-secondary">{position.avatar}</span>
              <div className="min-w-0"><h3 className="truncate text-sm font-semibold text-text-secondary">{position.tokenName}</h3><p className="text-xs text-text-muted">${position.symbol}</p></div>
            </div>
            <Badge tone={position.change24hPercent >= 0 ? "success" : "warning"}>{formatAccountPercent(position.change24hPercent)}</Badge>
          </div>
          <dl className="mt-4 grid min-w-0 grid-cols-2 gap-3 text-sm">
            <div className="min-w-0"><dt className="text-xs text-text-muted">Amount</dt><dd className="mt-1 break-words font-semibold tabular-nums text-text-secondary">{formatAccountNumber(position.amount, 2)}</dd></div>
            <div className="min-w-0"><dt className="text-xs text-text-muted">Value</dt><dd className="mt-1 break-words font-semibold tabular-nums text-text-secondary">{formatAccountUsd(position.valueUsd)}</dd></div>
            <div className="min-w-0"><dt className="text-xs text-text-muted">Portfolio</dt><dd className="mt-1 font-semibold tabular-nums text-text-secondary">{position.portfolioPercent.toFixed(1)}%</dd></div>
            <div className="min-w-0 text-right"><dt className="text-xs text-text-muted">Workspace</dt><dd className="mt-1"><Link className="font-semibold text-secondary" href={`/token/${encodeURIComponent(position.symbol)}`}>Open token</Link></dd></div>
          </dl>
        </Card>
      ))}
    </div>
  );
}
