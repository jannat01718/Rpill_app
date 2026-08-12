import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import type { RewardsHistoryEntry } from "../types";
import { formatDate } from "../format";

export function RewardsHistory({ entries }: { entries: readonly RewardsHistoryEntry[] }) {
  return (
    <Card>
      <CardHeader><CardTitle>Rewards history</CardTitle><CardDescription>Points and settlement activity.</CardDescription></CardHeader>
      <CardContent className="grid gap-2">
        {entries.map((entry) => (
          <article key={entry.id} className="grid min-w-0 gap-2 rounded-[0.625rem] border border-border bg-[#0d0e10] p-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0">
              <div className="flex min-w-0 flex-wrap items-center gap-2"><p className="text-sm font-semibold text-text-primary">{entry.label}</p><Badge tone={entry.status === "Pending" ? "warning" : "neutral"}>{entry.status}</Badge></div>
              <p className="mt-1 text-xs leading-5 text-text-secondary">{entry.detail} · {formatDate(entry.occurredAt)}</p>
            </div>
            <strong className="whitespace-nowrap text-sm tabular-nums text-text-primary">{entry.points ? `+${entry.points} Points` : entry.amountLabel ?? "—"}</strong>
          </article>
        ))}
      </CardContent>
    </Card>
  );
}
