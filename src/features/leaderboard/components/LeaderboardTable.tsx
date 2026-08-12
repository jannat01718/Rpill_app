import { AddressCopy, Card } from "@/components/ui";
import { formatLeaderboardNumber, formatLeaderboardUsd } from "../format";
import type { LeaderboardRow } from "../types";

export function LeaderboardTable({ rows }: { rows: readonly LeaderboardRow[] }) {
  return (
    <Card className="hidden min-w-0 overflow-hidden xl:block" data-testid="leaderboard-desktop-table">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[57.5rem] table-fixed border-collapse text-left text-[0.6875rem]">
          <thead className="bg-[linear-gradient(180deg,#111419,#0e1115)] text-text-muted">
            <tr>{["Rank","Participant","Score","Volume","Transactions","Launches","Points"].map((label) => <th key={label} className="h-13 px-3 font-medium">{label}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row) => (
              <tr key={row.id} className="text-text-secondary transition-colors hover:bg-white/[0.025]">
                <td className="h-[4.5rem] px-3 text-center"><span className={`mx-auto grid size-7 place-items-center rounded-[0.5rem] text-[0.625rem] font-semibold ${row.displayRank === 1 ? "bg-gradient-to-br from-[#f2ca20] to-[#ad7700] text-white" : row.displayRank === 2 ? "bg-gradient-to-br from-[#777d86] to-[#343942] text-white" : row.displayRank === 3 ? "bg-gradient-to-br from-[#bd541d] to-[#66220f] text-white" : "bg-white/[0.025] text-text-secondary"}`}>#{row.displayRank}</span></td>
                <td className="px-3"><strong className="block truncate text-[0.75rem] text-text-primary">{row.name}</strong><AddressCopy value={row.wallet} className="mt-1" /></td>
                <td className="px-3 font-mono font-semibold tabular-nums text-success">{formatLeaderboardNumber(row.score)}</td>
                <td className="px-3 font-mono tabular-nums">{formatLeaderboardUsd(row.volumeUsd)}</td>
                <td className="px-3 font-mono tabular-nums">{formatLeaderboardNumber(row.transactions)}</td>
                <td className="px-3 font-mono tabular-nums">{formatLeaderboardNumber(row.launches)}</td>
                <td className="px-3 font-mono tabular-nums">{formatLeaderboardNumber(row.points)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
