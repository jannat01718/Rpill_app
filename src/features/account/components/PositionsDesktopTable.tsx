import Link from "next/link";
import { Card } from "@/components/ui";
import { formatAccountNumber, formatAccountPercent, formatAccountUsd } from "../format";
import type { AccountPositionView } from "../types";

export function PositionsDesktopTable({ positions }: { positions: readonly AccountPositionView[] }) {
  return (
    <Card className="hidden min-w-0 overflow-hidden xl:block" data-testid="positions-desktop-table">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead className="bg-[#0d0e10] text-xs text-text-muted">
            <tr>
              {['Token','Amount','Value','24h','Portfolio','Action'].map((label) => <th key={label} className="px-4 py-3 font-semibold">{label}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {positions.map((position) => (
              <tr key={position.id} className="text-text-secondary">
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-control bg-[#0d0e10] font-semibold text-secondary">{position.avatar}</span><span><strong className="block text-text-secondary">{position.tokenName}</strong><span className="text-xs text-text-muted">${position.symbol}</span></span></div>
                </td>
                <td className="px-4 py-4 tabular-nums">{formatAccountNumber(position.amount, 2)}</td>
                <td className="px-4 py-4 font-semibold tabular-nums text-text-secondary">{formatAccountUsd(position.valueUsd)}</td>
                <td className={`px-4 py-4 font-semibold tabular-nums ${position.change24hPercent >= 0 ? 'text-success' : 'text-danger'}`}>{formatAccountPercent(position.change24hPercent)}</td>
                <td className="px-4 py-4 tabular-nums">{position.portfolioPercent.toFixed(1)}%</td>
                <td className="px-4 py-4"><Link className="font-semibold text-secondary hover:underline" href={`/token/${encodeURIComponent(position.symbol)}`}>Open</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
