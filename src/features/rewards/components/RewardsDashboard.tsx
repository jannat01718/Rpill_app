import { AddressCopy, Badge, Card } from "@/components/ui";
import { rewardsProgram } from "@/config/rewards";
import { estimateAirdropTokens, getSeasonPhase } from "@/domain/airdrop";
import type { RewardsSnapshot } from "../types";
import { formatPoints, formatTokenAmount } from "../format";
import { RewardsPointsChart } from "./RewardsPointsChart";

const phaseLabel = {
  upcoming: "Upcoming",
  active: "Active",
  "snapshot-pending": "Snapshot pending",
  "claim-window": "Claim window",
} as const;

export function RewardsDashboard({ snapshot }: { snapshot: RewardsSnapshot }) {
  const phase = getSeasonPhase(Date.parse(snapshot.asOfIso));
  const estimatedAirdrop = estimateAirdropTokens(snapshot.points.season);
  const stats = [
    ["Season Points", formatPoints(snapshot.points.season)],
    ["Trading", formatPoints(snapshot.points.trading)],
    ["Social", formatPoints(snapshot.points.social)],
    ["Eligible", `${snapshot.points.eligibleTradesToday}/10`],
  ] as const;

  return (
    <Card
      className="relative overflow-hidden rounded-[1.2rem] border-primary/20 bg-[radial-gradient(circle_at_82%_14%,rgba(236,69,79,0.085),transparent_24%),radial-gradient(circle_at_6%_0%,rgba(236,69,79,0.045),transparent_24%),linear-gradient(180deg,var(--rp-color-surface),var(--rp-color-background-raised))] p-4 sm:p-5"
      data-testid="rewards-dashboard"
    >
      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] xl:items-start">
        <div className="min-w-0">
          <div className="flex min-w-0 items-start gap-3.5">
            <div className="relative grid size-[4.5rem] shrink-0 place-items-center rounded-full bg-[conic-gradient(from_183deg,rgba(236,69,79,0.18)_0_18%,rgba(255,89,99,0.95)_18%_40%,rgba(201,52,62,0.82)_65%,rgba(255,105,113,0.58)_82%,rgba(236,69,79,0.18)_100%)] p-1 shadow-[0_18px_40px_rgba(0,0,0,0.24)] sm:size-[4.9rem]">
              <span className="grid size-full place-items-center rounded-full border border-white/10 bg-[#0a0d10] text-[1.7rem] font-bold text-white sm:text-[1.9rem]">
                {snapshot.identity.displayName.slice(0, 1).toUpperCase()}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <h2 className="min-w-0 break-words text-[1.22rem] font-semibold tracking-[-0.04em] text-white sm:text-[1.45rem]">
                  {snapshot.identity.displayName}
                </h2>
                <Badge tone="primary">Rewards</Badge>
              </div>
              <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-1.5">{snapshot.identity.address ? <AddressCopy value={snapshot.identity.address} /> : <span className="text-[0.73rem] text-text-secondary">Connect wallet</span>}<span className="text-[0.625rem] text-text-muted">{snapshot.identity.networkLabel}</span></div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[0.625rem] font-medium text-text-secondary">
                  {rewardsProgram.seasonLabel}
                </span>
                <span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[0.625rem] font-medium text-secondary">
                  {phaseLabel[phase]}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-[1rem] border border-white/[0.06] bg-white/[0.025] p-3.5 sm:p-4">
            <p className="text-[0.6875rem] font-semibold text-text-secondary">Estimated airdrop</p>
            <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-2.5">
              <strong className="break-words text-[1.6rem] font-bold tracking-[-0.05em] text-white sm:text-[1.9rem]">
                ≈ {formatTokenAmount(estimatedAirdrop)} RPILL
              </strong>
              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[0.625rem] font-semibold text-secondary">
                Season estimate
              </span>
            </div>
            <p className="mt-2 text-[0.6875rem] leading-5 text-text-muted">
              A compact wallet-style overview of your current rewards standing.
            </p>
          </div>
        </div>

        <div className="min-w-0 rounded-[1rem] border border-white/[0.06] bg-white/[0.02] p-3 sm:p-4">
          <RewardsPointsChart points={snapshot.chart} />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 overflow-hidden rounded-[1rem] border border-white/[0.055] bg-white/[0.025] sm:grid-cols-4">
        {stats.map(([label, value], index) => (
          <div
            key={label}
            className={`min-w-0 px-3 py-3 text-center ${index % 2 ? "border-l border-white/[0.07]" : ""} ${index >= 2 ? "border-t border-white/[0.07] sm:border-t-0" : ""} ${index === 2 ? "sm:border-l" : ""}`}
          >
            <p className="text-[0.625rem] font-medium leading-4 text-text-muted">{label}</p>
            <p className="mt-1 break-words text-[0.92rem] font-bold tracking-[-0.03em] text-white sm:text-[1.05rem]">{value}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
