"use client";

import { useMemo } from "react";
import { buildCurveModel, quoteCurveBuy, quoteCurveSell, type CurveState } from "@/domain/bondingCurve";
import { calculateMinimumReceive } from "@/domain/tradingFees";
import { getTradePointsEligibility } from "@/domain/rewards";
import { validateTradeInput } from "../format";
import type { TradePanelContext, TradeQuoteView, TradeSide, TradeWalletSnapshot } from "../types";

export function useTradeQuote(
  context: TradePanelContext,
  side: TradeSide,
  amountText: string,
  wallet: TradeWalletSnapshot,
): TradeQuoteView {
  return useMemo(() => {
    const inputValidation = validateTradeInput(amountText);
    const inputAmount = inputValidation.amount;
    const token = context.tradingToken;

    if (!Number.isFinite(token.oracleEthUsd) || token.oracleEthUsd <= 0) {
      return {
        quote: null,
        points: getTradePointsEligibility(0, 0, wallet.eligibleTradesToday),
        minimumReceive: 0,
        error: "Trading quote unavailable until a verified ETH/USD oracle snapshot is indexed.",
        inputAmount,
        canReview: false,
      };
    }

    if (token.migratedToDex) {
      return {
        quote: null,
        points: getTradePointsEligibility(0, token.oracleEthUsd, wallet.eligibleTradesToday),
        minimumReceive: 0,
        error: "Bonding-curve trading is closed after DEX migration. A production DEX router has not been supplied.",
        inputAmount,
        canReview: false,
      };
    }

    const model = buildCurveModel({
      curveTokens: token.curveAllocationTokens,
      liquidityTokens: token.dexLiquidityTokens,
      oracleEthUsd: token.oracleEthUsd,
    });

    const curveState: CurveState = {
      model,
      soldTokens: token.curveSoldTokens,
      creatorFeePercent: token.creatorFeePercent,
      hasAttributedReferrer: wallet.hasAttributedReferrer,
    };

    const quote = side === "buy"
      ? quoteCurveBuy(curveState, inputAmount)
      : quoteCurveSell(curveState, inputAmount, wallet.curvePurchasedTokenBalance);

    const minimumReceive = calculateMinimumReceive(quote.estimatedReceive);
    const points = getTradePointsEligibility(quote.notionalEth, token.oracleEthUsd, wallet.eligibleTradesToday);
    let error: string | null = null;

    if (!inputValidation.valid) {
      error = "Enter a valid non-negative decimal amount.";
    } else if (!inputValidation.empty && inputAmount <= 0) {
      error = "Amount must be greater than zero.";
    } else if (side === "buy" && inputAmount > wallet.ethBalance + 1e-10) {
      error = "Amount exceeds the available ETH balance.";
    } else if (side === "sell" && inputAmount > wallet.curvePurchasedTokenBalance + 1e-7) {
      error = "Amount exceeds the curve-purchased token balance available to sell.";
    } else if (quote.exceedsCurveLimit) {
      error = side === "buy"
        ? "Amount exceeds the remaining bonding-curve capacity."
        : "Amount exceeds the sellable curve balance.";
    }

    return {
      quote,
      points,
      minimumReceive,
      error,
      inputAmount,
      canReview: wallet.connected && inputAmount > 0 && !error,
    };
  }, [amountText, context.tradingToken, side, wallet]);
}
