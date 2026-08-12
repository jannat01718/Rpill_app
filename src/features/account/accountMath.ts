import type { AccountPosition, AccountPositionView, AccountPortfolioStats, CreatedTokenRecord } from "./types";

export function calculatePortfolioValue(positions: readonly AccountPosition[]): number {
  return positions.reduce((sum, position) => sum + Math.max(0, Number.isFinite(position.valueUsd) ? position.valueUsd : 0), 0);
}

export function withPortfolioWeights(positions: readonly AccountPosition[]): AccountPositionView[] {
  const total = calculatePortfolioValue(positions);
  return positions.map((position) => ({
    ...position,
    portfolioPercent: total > 0 ? Math.max(0, position.valueUsd) / total * 100 : 0,
  }));
}

export function calculatePortfolioStats(
  positions: readonly AccountPosition[],
  createdTokens: readonly CreatedTokenRecord[],
): AccountPortfolioStats {
  return {
    portfolioValueUsd: calculatePortfolioValue(positions),
    assetCount: positions.filter((position) => position.amount > 0).length,
    createdTokenCount: createdTokens.length,
  };
}
