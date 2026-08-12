import type { TokenWorkspaceData } from "@/features/token-workspace";
import type { CurveQuote } from "@/domain/bondingCurve";
import type { TradePointsEligibility } from "@/domain/rewards";

export type TradeSide = "buy" | "sell";

export interface TradeWalletSnapshot {
  connected: boolean;
  ethBalance: number;
  tokenBalance: number;
  curvePurchasedTokenBalance: number;
  eligibleTradesToday: number;
  hasAttributedReferrer: boolean;
}

export interface TradeTokenSnapshot {
  symbol: string;
  migratedToDex: boolean;
  creatorFeePercent: number;
  oracleEthUsd: number;
  curveAllocationTokens: number;
  dexLiquidityTokens: number;
  curveSoldTokens: number;
}

export interface TradePanelContext {
  token: TokenWorkspaceData;
  tradingToken: TradeTokenSnapshot;
  wallet: TradeWalletSnapshot;
}

export interface TradeQuoteView {
  quote: CurveQuote | null;
  points: TradePointsEligibility;
  minimumReceive: number;
  error: string | null;
  inputAmount: number;
  canReview: boolean;
}
