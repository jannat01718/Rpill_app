import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Metric, Progress } from "@/components/ui";
import { rewardsProgram } from "@/config/rewards";
import { estimateAirdropTokens, getSeasonPhase } from "@/domain/airdrop";
import type { RewardsSnapshot } from "../types";
import { formatDate, formatPoints, formatTokenAmount } from "../format";

export function AirdropPanel({ snapshot }: { snapshot: RewardsSnapshot }) {
  const estimate = estimateAirdropTokens(snapshot.points.season);
  const total = rewardsProgram.estimatedOtherParticipantPoints + snapshot.points.season;
  const sharePercent = total > 0 ? (snapshot.points.season / total) * 100 : 0;
  const phase = getSeasonPhase(Date.parse(snapshot.asOfIso));
  const claimOpen = phase === "claim-window";

  return (
    <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Season 1 RPILL airdrop</CardTitle>
              <CardDescription>Points determine a proportional estimate from the configured seasonal pool.</CardDescription>
            </div>
            <Badge tone="primary">10,000,000 RPILL pool</Badge>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Metric label="Your Season Points" value={formatPoints(snapshot.points.season)} />
            <Metric label="Estimated RPILL" value={formatTokenAmount(estimate)} helper="Estimate only" />
            <Metric label="Snapshot" value={formatDate(rewardsProgram.snapshotIso)} />
            <Metric label="Claim opens" value={formatDate(rewardsProgram.claimOpensIso)} />
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between gap-3 text-xs text-text-secondary">
              <span>Estimated network share</span><strong className="tabular-nums text-text-primary">{sharePercent.toFixed(4)}%</strong>
            </div>
            <Progress value={Math.min(sharePercent, 100)} label="Estimated network Points share" />
          </div>
          <p className="rounded-[0.625rem] border border-border bg-[#0d0e10] p-3 text-xs leading-5 text-text-secondary">
            This estimate is informational until eligibility is finalized by the production rewards snapshot and claim contract.
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Claim status</CardTitle><CardDescription>Settlement boundary</CardDescription></CardHeader>
        <CardContent className="grid gap-3">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <Badge tone={claimOpen ? "warning" : "neutral"}>{claimOpen ? "Claim window" : "Claim not open"}</Badge>
            <Button size="compact" className="w-[7.5rem] shrink-0 whitespace-normal px-2 text-center leading-4 sm:w-[9.5rem]" disabled>{claimOpen ? "Settlement required" : "Opens Dec 7"}</Button>
          </div>
          <p className="text-xs leading-5 text-text-secondary">No airdrop contract address or transaction path is invented in this stage.</p>
        </CardContent>
      </Card>
    </div>
  );
}
