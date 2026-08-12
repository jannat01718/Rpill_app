import type { MarketToken } from "@/features/market/types";
import type { VestingSchedule } from "@/domain/vesting";

export interface AccountIdentity {
  displayName: string;
  address: `0x${string}`;
  networkLabel: string;
  joinedAtIso: string;
  avatarLabel: string;
}

export interface AccountPosition {
  id: string;
  tokenName: string;
  symbol: string;
  avatar: string;
  amount: number;
  valueUsd: number;
  change24hPercent: number;
}

export interface AccountPositionView extends AccountPosition {
  portfolioPercent: number;
}

export type AccountActivityKind = "buy" | "sell" | "create" | "reward" | "vesting";

export interface AccountActivityItem {
  id: string;
  kind: AccountActivityKind;
  title: string;
  detail: string;
  valueLabel: string;
  occurredAtIso: string;
  status: "Indexed" | "Pending";
}

export interface CreatedTokenRecord {
  token: MarketToken;
  createdAtIso: string;
}

export interface AccountVestingRecord {
  id: string;
  chainId: number;
  tokenName: string;
  symbol: string;
  alreadyReleasedVestedTokens: number;
  schedule: VestingSchedule;
}

export interface AccountPortfolioStats {
  portfolioValueUsd: number;
  assetCount: number;
  createdTokenCount: number;
}

export interface AccountSnapshot {
  identity: AccountIdentity;
  stats: AccountPortfolioStats;
  positions: readonly AccountPositionView[];
  activity: readonly AccountActivityItem[];
  createdTokens: readonly CreatedTokenRecord[];
  vesting: readonly AccountVestingRecord[];
  snapshotAtIso: string;
  disclosure: string;
}
