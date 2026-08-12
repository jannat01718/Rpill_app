import { rewardsProgram } from "@/config/rewards";

export type SeasonPhase = "upcoming" | "active" | "snapshot-pending" | "claim-window";

export function getSeasonPhase(nowMs: number): SeasonPhase {
  const start = Date.parse(rewardsProgram.seasonStartIso);
  const end = Date.parse(rewardsProgram.seasonEndIso);
  const claim = Date.parse(rewardsProgram.claimOpensIso);
  if (nowMs < start) return "upcoming";
  if (nowMs <= end) return "active";
  if (nowMs < claim) return "snapshot-pending";
  return "claim-window";
}

export function estimateAirdropTokens(userSeasonPoints: number, otherParticipantPoints = rewardsProgram.estimatedOtherParticipantPoints) {
  const user = Math.max(0, Number.isFinite(userSeasonPoints) ? userSeasonPoints : 0);
  const other = Math.max(0, Number.isFinite(otherParticipantPoints) ? otherParticipantPoints : 0);
  const total = user + other;
  return total > 0 ? (user / total) * rewardsProgram.airdropPoolTokens : 0;
}

export function canCreditSocialTask(completedTaskIds: readonly string[], taskId: string) {
  return !completedTaskIds.includes(taskId);
}

export function creditSocialTask(completedTaskIds: readonly string[], taskId: string, currentSocialPoints: number) {
  if (!canCreditSocialTask(completedTaskIds, taskId)) {
    return { credited: false, completedTaskIds: [...completedTaskIds], socialPoints: currentSocialPoints, awardedPoints: 0 };
  }
  return {
    credited: true,
    completedTaskIds: [...completedTaskIds, taskId],
    socialPoints: Math.max(0, currentSocialPoints) + rewardsProgram.socialTaskPoints,
    awardedPoints: rewardsProgram.socialTaskPoints,
  };
}
