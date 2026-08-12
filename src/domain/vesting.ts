import { launchEconomics } from "@/config/economics";

export interface VestingSchedule {
  allocationTokens: number;
  immediateUnlockTokens: number;
  vestedTokens: number;
  durationDays: number;
  startTimestampMs: number;
  endTimestampMs: number;
}

export interface VestingSnapshot extends VestingSchedule {
  vestedSoFarTokens: number;
  releasableVestedTokens: number;
  progressPercent: number;
}

export function buildCreatorVestingSchedule(allocationTokens: number, startTimestampMs: number): VestingSchedule {
  const safeAllocation = Number.isFinite(allocationTokens) ? Math.max(0, allocationTokens) : 0;
  const immediateUnlockTokens = safeAllocation * launchEconomics.creatorImmediateUnlockPercent / 100;
  const vestedTokens = safeAllocation * launchEconomics.creatorVestingPercent / 100;
  const durationDays = launchEconomics.creatorVestingDays;
  return {
    allocationTokens: safeAllocation,
    immediateUnlockTokens,
    vestedTokens,
    durationDays,
    startTimestampMs,
    endTimestampMs: startTimestampMs + durationDays * 24 * 60 * 60 * 1000,
  };
}

export function getVestingSnapshot(schedule: VestingSchedule, timestampMs: number, alreadyReleasedVestedTokens = 0): VestingSnapshot {
  const elapsed = Math.max(0, timestampMs - schedule.startTimestampMs);
  const duration = Math.max(1, schedule.endTimestampMs - schedule.startTimestampMs);
  const progressPercent = Math.min(100, elapsed / duration * 100);
  const vestedSoFarTokens = schedule.vestedTokens * progressPercent / 100;
  const releasableVestedTokens = Math.max(0, vestedSoFarTokens - Math.max(0, alreadyReleasedVestedTokens));
  return { ...schedule, vestedSoFarTokens, releasableVestedTokens, progressPercent };
}
