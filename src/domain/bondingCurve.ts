import { tokenEconomics } from "@/config/economics";
import { calculateTradeFees, type TradeFeeBreakdown } from "./tradingFees";

export interface CurveModelInput {
  curveTokens: number;
  liquidityTokens: number;
  oracleEthUsd: number;
  totalSupply?: number;
  migrationFdvUsd?: number;
}

export interface CurveModel {
  curveTokens: number;
  liquidityTokens: number;
  oracleEthUsd: number;
  migrationFdvUsd: number;
  virtualTokenStart: number;
  virtualTokenEnd: number;
  virtualEthStart: number;
  virtualEthEnd: number;
  invariant: number;
  netEthTarget: number;
  startPriceUsd: number;
  finalPriceUsd: number;
}

export interface CurveState {
  model: CurveModel;
  soldTokens: number;
  creatorFeePercent: number;
  hasAttributedReferrer?: boolean;
}

export interface CurveQuote {
  side: "buy" | "sell";
  inputAmount: number;
  notionalEth: number;
  estimatedReceive: number;
  receiveAsset: "ETH" | "TOKEN";
  curveTokenAmount: number;
  priceImpactPercent: number;
  fees: TradeFeeBreakdown;
  exceedsCurveLimit: boolean;
  maximumInput: number;
}

const EPSILON = 1e-10;

function finitePositive(value: number, fallback = 0) {
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function buildCurveModel(input: CurveModelInput): CurveModel {
  const curveTokens = finitePositive(input.curveTokens);
  const liquidityTokens = finitePositive(input.liquidityTokens);
  const oracleEthUsd = finitePositive(input.oracleEthUsd);
  const totalSupply = finitePositive(input.totalSupply ?? tokenEconomics.totalSupply);
  const migrationFdvUsd = finitePositive(input.migrationFdvUsd ?? tokenEconomics.migrationFdvUsd);

  if (oracleEthUsd <= 0) {
    throw new RangeError("A positive indexed ETH/USD oracle value is required for curve quoting.");
  }

  if (curveTokens <= liquidityTokens) {
    throw new RangeError("Curve allocation must exceed the fixed DEX liquidity allocation.");
  }

  const finalPriceUsd = migrationFdvUsd / totalSupply;
  const finalPriceEth = finalPriceUsd / oracleEthUsd;
  const virtualTokenStart = curveTokens * curveTokens / (curveTokens - liquidityTokens);
  const virtualTokenEnd = virtualTokenStart - curveTokens;
  const virtualEthEnd = finalPriceEth * virtualTokenEnd;
  const netEthTarget = finalPriceEth * liquidityTokens;
  const virtualEthStart = virtualEthEnd - netEthTarget;

  if (!(virtualTokenStart > curveTokens && virtualTokenEnd > 0 && virtualEthStart > 0 && virtualEthEnd > virtualEthStart)) {
    throw new RangeError("Bonding-curve calibration produced an invalid reserve model.");
  }

  const invariant = virtualTokenStart * virtualEthStart;
  const startPriceUsd = virtualEthStart / virtualTokenStart * oracleEthUsd;

  return {
    curveTokens,
    liquidityTokens,
    oracleEthUsd,
    migrationFdvUsd,
    virtualTokenStart,
    virtualTokenEnd,
    virtualEthStart,
    virtualEthEnd,
    invariant,
    netEthTarget,
    startPriceUsd,
    finalPriceUsd,
  };
}

export function getCurveReserves(state: CurveState) {
  const soldTokens = clamp(state.soldTokens, 0, state.model.curveTokens);
  const virtualTokenReserve = Math.max(state.model.virtualTokenEnd, state.model.virtualTokenStart - soldTokens);
  const virtualEthReserve = state.model.invariant / virtualTokenReserve;
  return { soldTokens, virtualTokenReserve, virtualEthReserve };
}

export function getCurveSpotPriceUsd(state: CurveState) {
  const { virtualTokenReserve, virtualEthReserve } = getCurveReserves(state);
  return virtualEthReserve / virtualTokenReserve * state.model.oracleEthUsd;
}

export function getCurveInventoryRemaining(state: CurveState) {
  return Math.max(0, state.model.curveTokens - clamp(state.soldTokens, 0, state.model.curveTokens));
}

export function getCurveProgressPercent(state: CurveState) {
  return state.model.curveTokens > 0
    ? clamp(state.soldTokens / state.model.curveTokens * 100, 0, 100)
    : 0;
}

export function getMaxCurveBuyGrossEth(state: CurveState) {
  const { virtualEthReserve } = getCurveReserves(state);
  const remainingNetEth = Math.max(0, state.model.virtualEthEnd - virtualEthReserve);
  const feesForOneEth = calculateTradeFees(1, state.creatorFeePercent, state.hasAttributedReferrer);
  const netFraction = Math.max(EPSILON, 1 - feesForOneEth.totalFeePercent / 100);
  return remainingNetEth / netFraction;
}

export function quoteCurveBuy(state: CurveState, grossEth: number): CurveQuote {
  const inputAmount = Number.isFinite(grossEth) ? Math.max(0, grossEth) : 0;
  const { soldTokens, virtualTokenReserve: currentX, virtualEthReserve: currentY } = getCurveReserves(state);
  const fees = calculateTradeFees(inputAmount, state.creatorFeePercent, state.hasAttributedReferrer);
  const remainingNetEth = Math.max(0, state.model.virtualEthEnd - currentY);
  const acceptedNetEth = Math.min(fees.netTradeEth, remainingNetEth);
  const nextY = currentY + acceptedNetEth;
  const nextX = nextY > 0 ? state.model.invariant / nextY : currentX;
  const remainingTokens = Math.max(0, state.model.curveTokens - soldTokens);
  const estimatedReceive = Math.min(remainingTokens, Math.max(0, currentX - nextX));
  const startPrice = currentY / currentX;
  const endPrice = nextY / Math.max(nextX, EPSILON);
  const priceImpactPercent = startPrice > 0 ? Math.max(0, (endPrice / startPrice - 1) * 100) : 0;
  const maximumInput = getMaxCurveBuyGrossEth(state);

  return {
    side: "buy",
    inputAmount,
    notionalEth: inputAmount,
    estimatedReceive,
    receiveAsset: "TOKEN",
    curveTokenAmount: estimatedReceive,
    priceImpactPercent,
    fees,
    exceedsCurveLimit: inputAmount > maximumInput + EPSILON,
    maximumInput,
  };
}

export function quoteCurveSell(state: CurveState, tokenAmount: number, walletCurveBalance: number): CurveQuote {
  const inputAmount = Number.isFinite(tokenAmount) ? Math.max(0, tokenAmount) : 0;
  const { soldTokens, virtualTokenReserve: currentX, virtualEthReserve: currentY } = getCurveReserves(state);
  const maximumInput = Math.max(0, Math.min(soldTokens, Number.isFinite(walletCurveBalance) ? walletCurveBalance : 0));
  const acceptedTokenAmount = Math.min(inputAmount, maximumInput);
  const nextX = Math.min(state.model.virtualTokenStart, currentX + acceptedTokenAmount);
  const nextY = state.model.invariant / Math.max(nextX, EPSILON);
  const notionalEth = Math.max(0, currentY - nextY);
  const fees = calculateTradeFees(notionalEth, state.creatorFeePercent, state.hasAttributedReferrer);
  const startPrice = currentY / currentX;
  const endPrice = nextY / Math.max(nextX, EPSILON);
  const priceImpactPercent = startPrice > 0 ? Math.max(0, (1 - endPrice / startPrice) * 100) : 0;

  return {
    side: "sell",
    inputAmount,
    notionalEth,
    estimatedReceive: fees.netTradeEth,
    receiveAsset: "ETH",
    curveTokenAmount: acceptedTokenAmount,
    priceImpactPercent,
    fees,
    exceedsCurveLimit: inputAmount > maximumInput + EPSILON,
    maximumInput,
  };
}
