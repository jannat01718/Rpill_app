export type RewardsTabId = "earn" | "airdrop" | "claims" | "history" | "rules";
export type RewardTaskId = "x-follow" | "x-post" | "x-repost" | "telegram";
export type RewardTaskStatus = "available" | "verified";
export type FeeClaimType = "referral" | "creator" | "campaign";

export interface RewardsIdentity {
  connected: boolean;
  displayName: string;
  address?: string;
  networkLabel: string;
}

export interface RewardsPointsSnapshot {
  season: number;
  lifetime: number;
  trading: number;
  social: number;
  pending: number;
  eligibleTradesToday: number;
}

export interface RewardChartPoint {
  dateIso: string;
  seasonPoints: number;
}

export interface CommunityTask {
  id: RewardTaskId;
  label: string;
  detail: string;
  rewardPoints: number;
  status: RewardTaskStatus;
}

export interface FeeClaim {
  id: string;
  chainId: number;
  type: FeeClaimType;
  label: string;
  amountEth: number;
  sourceVault: string;
  settlementAvailable: boolean;
}

export interface RewardVault {
  id: string;
  label: string;
  asset: "ETH" | "USDC";
  balance: number;
  purpose: string;
}

export interface ReferralSnapshot {
  inviteCode: string;
  invitePath: string;
  walletCount: number;
  volumeEth: number;
  claimableEth: number;
  sourceVault: string;
  recentEarnings: readonly { id: string; amountEth: number; occurredAt: string; walletLabel: string }[];
}

export interface RewardsHistoryEntry {
  id: string;
  category: "trade" | "social" | "claim" | "airdrop";
  label: string;
  detail: string;
  points?: number;
  amountLabel?: string;
  occurredAt: string;
  status: "Pending" | "Unavailable";
}

export interface RewardsSnapshot {
  identity: RewardsIdentity;
  points: RewardsPointsSnapshot;
  chart: readonly RewardChartPoint[];
  tasks: readonly CommunityTask[];
  feeClaims: readonly FeeClaim[];
  vaults: readonly RewardVault[];
  referral: ReferralSnapshot;
  history: readonly RewardsHistoryEntry[];
  asOfIso: string;
}
