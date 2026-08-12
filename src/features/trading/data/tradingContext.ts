import type { TokenWorkspaceData } from "@/features/token-workspace";
import type { TradePanelContext } from "../types";

export function buildTradePanelContext(token: TokenWorkspaceData): TradePanelContext {
  const curveAllocationTokens = token.totalSupply * token.bondingCurveAllocationPercent / 100;
  const dexLiquidityTokens = token.totalSupply * token.dexLiquidityAllocationPercent / 100;
  const soldFraction = Math.min(1, Math.max(0, token.market.curveProgress / 100));
  return {
    token,
    tradingToken: {
      symbol: token.market.symbol,
      migratedToDex: token.market.status === "DEX",
      creatorFeePercent: 0,
      oracleEthUsd: token.curve.oracleEthUsd ?? 0,
      curveAllocationTokens,
      dexLiquidityTokens,
      curveSoldTokens: curveAllocationTokens * soldFraction,
    },
    wallet: {
      connected: false,
      ethBalance: 0,
      tokenBalance: 0,
      curvePurchasedTokenBalance: 0,
      eligibleTradesToday: 0,
      hasAttributedReferrer: false,
    },
  };
}
