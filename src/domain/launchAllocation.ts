import { launchEconomics, tokenEconomics } from "@/config/economics";

export type LaunchMode = "fair" | "creator";

export interface LaunchAllocation {
  totalSupply: number;
  creatorAllocationPercent: number;
  creatorAllocationTokens: number;
  creatorImmediateTokens: number;
  creatorVestedTokens: number;
  curveAllocationPercent: number;
  curveAllocationTokens: number;
  dexLiquidityAllocationPercent: number;
  dexLiquidityTokens: number;
  totalAllocationPercent: number;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, Number.isFinite(value) ? value : 0));
}

export function calculateLaunchAllocation(
  mode: LaunchMode,
  requestedCreatorAllocationPercent = 0,
): LaunchAllocation {
  const creatorAllocationPercent = mode === "creator"
    ? clamp(requestedCreatorAllocationPercent, 0, launchEconomics.maximumCreatorAllocationPercent)
    : 0;
  const dexLiquidityAllocationPercent = tokenEconomics.dexLiquidityAllocationPercent;
  const curveAllocationPercent = 100 - dexLiquidityAllocationPercent - creatorAllocationPercent;
  const totalSupply = tokenEconomics.totalSupply;
  const creatorAllocationTokens = totalSupply * creatorAllocationPercent / 100;
  const creatorImmediateTokens = creatorAllocationTokens * launchEconomics.creatorImmediateUnlockPercent / 100;
  const creatorVestedTokens = creatorAllocationTokens * launchEconomics.creatorVestingPercent / 100;
  const curveAllocationTokens = totalSupply * curveAllocationPercent / 100;
  const dexLiquidityTokens = totalSupply * dexLiquidityAllocationPercent / 100;

  return {
    totalSupply,
    creatorAllocationPercent,
    creatorAllocationTokens,
    creatorImmediateTokens,
    creatorVestedTokens,
    curveAllocationPercent,
    curveAllocationTokens,
    dexLiquidityAllocationPercent,
    dexLiquidityTokens,
    totalAllocationPercent: creatorAllocationPercent + curveAllocationPercent + dexLiquidityAllocationPercent,
  };
}
