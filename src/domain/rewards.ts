import { pointsEconomics } from "@/config/economics";

export type TradePointsReason = "enter-amount" | "eligible" | "minimum" | "daily-cap";

export interface TradePointsEligibility {
  eligible: boolean;
  points: number;
  tradeUsd: number;
  reason: TradePointsReason;
  amountNeededUsd: number;
}

export function getTradePointsEligibility(notionalEth: number, ethUsd: number, eligibleTradesToday: number): TradePointsEligibility {
  const tradeUsd = Math.max(0, Number.isFinite(notionalEth) ? notionalEth : 0)
    * Math.max(0, Number.isFinite(ethUsd) ? ethUsd : 0);

  if (tradeUsd <= 0) {
    return { eligible: false, points: 0, tradeUsd, reason: "enter-amount", amountNeededUsd: pointsEconomics.minimumTradeUsd };
  }

  if (eligibleTradesToday >= pointsEconomics.maximumEligibleTradesPerDay) {
    return { eligible: false, points: 0, tradeUsd, reason: "daily-cap", amountNeededUsd: 0 };
  }

  if (tradeUsd + 1e-8 < pointsEconomics.minimumTradeUsd) {
    return {
      eligible: false,
      points: 0,
      tradeUsd,
      reason: "minimum",
      amountNeededUsd: Math.max(0, pointsEconomics.minimumTradeUsd - tradeUsd),
    };
  }

  return {
    eligible: true,
    points: pointsEconomics.pointsPerEligibleTrade,
    tradeUsd,
    reason: "eligible",
    amountNeededUsd: 0,
  };
}
