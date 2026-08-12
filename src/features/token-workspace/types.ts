import type { MarketToken } from "@/features/market/types";

export type TokenPrimaryTab = "overview" | "chart" | "chat" | "trades";
export type TokenToolTab = "holders" | "curve" | "liquidity" | "about";

export interface TokenPricePoint {
  label: string;
  value: number;
}
export interface TokenTradeRecord { id:string; side:"buy"|"sell"; wallet:string; tokenAmount:number; ethAmount:number; transactionHash:string; finality:"unconfirmed"|"confirmed"|"finalized"; occurredAtIso:string; }

export interface TokenWorkspaceLinkSet {
  website?: string;
  x?: string;
  telegram?: string;
}

export interface TokenLaunchConfigItem {
  label: string;
  value: string;
}

export interface TokenHolderSnapshot {
  reportedHolders: number;
  maxWalletPolicy: string;
  curveInventorySoldPercent: number;
}

export interface TokenCurveSnapshot {
  virtualTokenReserve: number;
  virtualEthReserve: number;
  invariant: number;
  curveInventoryRemainingPercent: number;
  currentPriceUsd: number;
  currentNetEthReserve: number;
  graduationTargetEth: number;
  oracleSnapshot: string;
  oracleEthUsd?: number;
  migrationTrigger: string;
}

export interface TokenLiquiditySnapshot {
  dexTokenReserve: number;
  netCurveEth: number;
  migrationStatus: string;
  openingLiquidity: string;
  reserveReconciliation: string;
  lockStatus: string;
}

export interface TokenWorkspaceData {
  market: MarketToken;
  contractAddress: `0x${string}`;
  creatorAddress: `0x${string}` | null;
  description: string;
  launchMode: string;
  totalSupply: number;
  bondingCurveAllocationPercent: number;
  dexLiquidityAllocationPercent: number;
  graduationTargetEth: number;
  snapshotFdvUsd: number;
  dexPair?: string;
  links: TokenWorkspaceLinkSet;
  creatorVestingSummary?: string;
  verificationDisclosure: string;
  immutableLaunchConfig: readonly TokenLaunchConfigItem[];
  priceSeries: readonly TokenPricePoint[];
  trades: readonly TokenTradeRecord[];
  holders: TokenHolderSnapshot;
  curve: TokenCurveSnapshot;
  liquidity: TokenLiquiditySnapshot;
}
