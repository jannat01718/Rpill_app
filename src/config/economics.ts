export const tokenEconomics = Object.freeze({
  totalSupply: 1_000_000_000,
  decimals: 18,
  fairLaunchCurveAllocationPercent: 85.9375,
  dexLiquidityAllocationPercent: 14.0625,
  graduationTargetEth: 3,
  migrationFdvUsd: 40_000,
  liquidityLockDays: 365,
});

export const launchEconomics = Object.freeze({
  fairLaunchCreationFeeUsd: 2,
  creatorLaunchCreationFeeUsd: 5,
  maximumCreatorAllocationPercent: 2,
  creatorImmediateUnlockPercent: 20,
  creatorVestingPercent: 80,
  creatorVestingDays: 60,
  firstDayMaxWalletPercent: 1,
  firstDayMaxWalletHours: 24,
});

export const tradingEconomics = Object.freeze({
  platformFeePercent: 1.2,
  maxCreatorFeePercent: 0.8,
  maxTotalFeePercent: 2,
  tolerancePercent: 1,
  platformDistributionPercent: Object.freeze({
    treasury: 75,
    referralInfluencer: 20,
    communityCampaign: 5,
  }),
});

export const pointsEconomics = Object.freeze({
  minimumTradeUsd: 50,
  pointsPerEligibleTrade: 20,
  maximumEligibleTradesPerDay: 10,
});
