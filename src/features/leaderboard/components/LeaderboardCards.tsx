import { AddressCopy, Badge, Card } from "@/components/ui";
import { formatLeaderboardNumber, formatLeaderboardUsd } from "../format";
import type { LeaderboardRow } from "../types";

export function LeaderboardCards({ rows }: { rows: readonly LeaderboardRow[] }) {
  return (
    <div className="grid min-w-0 gap-3 xl:hidden" data-testid="leaderboard-mobile-cards">
      {rows.map((row) => (
        <Card key={row.id} className="min-w-0 p-4">
          <div className="flex min-w-0 items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2"><Badge tone={row.displayRank <= 3 ? "primary" : "neutral"}>#{row.displayRank}</Badge><h3 className="truncate text-[0.8125rem] font-semibold text-text-primary">{row.name}</h3></div>
              <AddressCopy value={row.wallet} className="mt-1" />
            </div>
            <div className="shrink-0 text-right"><p className="font-mono text-[0.625rem] uppercase tracking-[0.07em] text-text-muted">Score</p><p className="mt-1 font-mono text-[0.75rem] font-semibold tabular-nums text-success">{formatLeaderboardNumber(row.score)}</p></div>
          </div>
          <dl className="mt-4 grid min-w-0 grid-cols-2 gap-3 border-t border-border pt-3 text-[0.6875rem]">
            <div><dt className="font-mono text-[0.625rem] text-text-muted">Volume</dt><dd className="mt-1 font-semibold tabular-nums text-text-primary">{formatLeaderboardUsd(row.volumeUsd)}</dd></div>
            <div><dt className="font-mono text-[0.625rem] text-text-muted">Transactions</dt><dd className="mt-1 font-semibold tabular-nums text-text-primary">{formatLeaderboardNumber(row.transactions)}</dd></div>
            <div><dt className="font-mono text-[0.625rem] text-text-muted">Launches</dt><dd className="mt-1 font-semibold tabular-nums text-text-primary">{formatLeaderboardNumber(row.launches)}</dd></div>
            <div><dt className="font-mono text-[0.625rem] text-text-muted">Points</dt><dd className="mt-1 font-semibold tabular-nums text-text-primary">{formatLeaderboardNumber(row.points)}</dd></div>
          </dl>
        </Card>
      ))}
    </div>
  );
}
