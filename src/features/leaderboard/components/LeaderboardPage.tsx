import { PageHeader } from "@/components/layout";
import { ServiceUnavailable } from "@/components/ui";
import { RpillApiClientError } from "@/lib/api/rpillApiClient";
import { leaderboardDataAdapter } from "../adapters/LeaderboardDataAdapter";
import { LeaderboardHub } from "./LeaderboardHub";

export async function LeaderboardPage() {
  let snapshot;
  try {
    snapshot = await leaderboardDataAdapter.getSnapshot();
  } catch (error) {
    if (!(error instanceof RpillApiClientError)) throw error;
    return <ServiceUnavailable title="Leaderboard data is unavailable" />;
  }
  return (
    <div className="min-w-0">
      <div className="relative overflow-hidden rounded-[1.125rem] border border-primary/15 bg-[radial-gradient(circle_at_92%_8%,rgba(236,69,79,0.11),transparent_18rem),linear-gradient(145deg,rgba(18,23,17,0.2),#0a0d11)] p-5 sm:p-6">
        <PageHeader eyebrow="Community" title="Leaderboard" description="Rank participants by overall score, trading volume, launches or Points. Compact layouts use readable cards instead of forcing page-level table scrolling." />
        <div className="pointer-events-none absolute -bottom-32 -right-20 size-64 rounded-full border border-primary/10 shadow-[0_0_0_38px_rgba(236,69,79,0.016),0_0_0_76px_rgba(236,69,79,0.01)]" aria-hidden="true" />
      </div>
      <div className="mt-4"><LeaderboardHub snapshot={snapshot} /></div>
    </div>
  );
}
