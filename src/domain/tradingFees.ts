import { tradingEconomics } from "@/config/economics";

export interface TradeFeeBreakdown {
  notionalEth: number;
  platformFeePercent: number;
  creatorFeePercent: number;
  totalFeePercent: number;
  platformFeeEth: number;
  creatorFeeEth: number;
  totalFeeEth: number;
  netTradeEth: number;
  treasuryEth: number;
  referralInfluencerEth: number;
  communityCampaignEth: number;
  unassignedReferralRedirectEth: number;
}

function finiteNonNegative(value: number) {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

export function validateCreatorFeePercent(value: number) {
  const creatorFeePercent = finiteNonNegative(value);
  return creatorFeePercent <= tradingEconomics.maxCreatorFeePercent
    && tradingEconomics.platformFeePercent + creatorFeePercent <= tradingEconomics.maxTotalFeePercent;
}

export function calculateTradeFees(
  notionalEth: number,
  creatorFeePercent = 0,
  hasAttributedReferrer = false,
): TradeFeeBreakdown {
  const gross = finiteNonNegative(notionalEth);
  const creatorRate = finiteNonNegative(creatorFeePercent);

  if (!validateCreatorFeePercent(creatorRate)) {
    throw new RangeError(`Creator fee must keep total trading fee at or below ${tradingEconomics.maxTotalFeePercent}%.`);
  }

  const platformFeeEth = gross * tradingEconomics.platformFeePercent / 100;
  const creatorFeeEth = gross * creatorRate / 100;
  const treasuryEth = platformFeeEth * tradingEconomics.platformDistributionPercent.treasury / 100;
  const referralShare = platformFeeEth * tradingEconomics.platformDistributionPercent.referralInfluencer / 100;
  const baseCommunityEth = platformFeeEth * tradingEconomics.platformDistributionPercent.communityCampaign / 100;
  const unassignedReferralRedirectEth = hasAttributedReferrer ? 0 : referralShare;

  return {
    notionalEth: gross,
    platformFeePercent: tradingEconomics.platformFeePercent,
    creatorFeePercent: creatorRate,
    totalFeePercent: tradingEconomics.platformFeePercent + creatorRate,
    platformFeeEth,
    creatorFeeEth,
    totalFeeEth: platformFeeEth + creatorFeeEth,
    netTradeEth: Math.max(0, gross - platformFeeEth - creatorFeeEth),
    treasuryEth,
    referralInfluencerEth: hasAttributedReferrer ? referralShare : 0,
    communityCampaignEth: baseCommunityEth + unassignedReferralRedirectEth,
    unassignedReferralRedirectEth,
  };
}

export function calculateMinimumReceive(estimatedReceive: number, tolerancePercent = tradingEconomics.tolerancePercent) {
  const receive = finiteNonNegative(estimatedReceive);
  const tolerance = Math.min(100, finiteNonNegative(tolerancePercent));
  return receive * (1 - tolerance / 100);
}
