import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import { pointsEconomics } from "@/config/economics";
import { rewardsProgram } from "@/config/rewards";
import { formatDate, formatTokenAmount } from "../format";

const rules = [
  `Minimum eligible trade value: $${pointsEconomics.minimumTradeUsd}.`,
  `Each eligible trade earns ${pointsEconomics.pointsPerEligibleTrade} Points.`,
  `Maximum ${pointsEconomics.maximumEligibleTradesPerDay} eligible trades per day.`,
  `Each one-time social task earns ${rewardsProgram.socialTaskPoints} Points and cannot credit twice.`,
  `Season pool: ${formatTokenAmount(rewardsProgram.airdropPoolTokens, 0)} RPILL.`,
  `Season starts ${formatDate(rewardsProgram.seasonStartIso)} and snapshots ${formatDate(rewardsProgram.snapshotIso)}.`,
  `Claim window is scheduled to open ${formatDate(rewardsProgram.claimOpensIso)}.`,
];

export function RewardsRules() {
  return (
    <Card>
      <CardHeader><CardTitle>Season 1 rules</CardTitle><CardDescription>Season 1 program rules and eligibility conditions.</CardDescription></CardHeader>
      <CardContent>
        <ol className="grid gap-2">
          {rules.map((rule, index) => <li key={rule} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-[0.625rem] border border-border bg-[#0d0e10] p-3 text-sm text-text-secondary"><span className="font-bold text-primary">{index + 1}</span><span>{rule}</span></li>)}
        </ol>
        <p className="mt-4 text-xs leading-5 text-text-muted">Verification and settlement actions are available only when their trusted production services and contracts are configured.</p>
      </CardContent>
    </Card>
  );
}
