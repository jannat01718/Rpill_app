import type { MarketToken } from "@/features/market/types";
import type { ActivitySnapshot } from "@/features/activity/types";
import type { LeaderboardSnapshot } from "@/features/leaderboard/types";
import type { CommunityRoom, CommunityRoomDetail } from "@/features/community/types";
import type { SendCommunityMessageInput } from "@/features/community/adapters/CommunityAdapter";
import type { RewardsSnapshot, RewardTaskId } from "@/features/rewards/types";
import type { AdminSnapshot, AdminAuthorizationState } from "@/features/admin/types";
import type { AdminActionRequest, AdminActionResult } from "@/features/admin/adapters/AdminActionAdapter";
import type { TokenLaunchRequest, TokenLaunchResult } from "@/features/launch/types";
import type { TokenWorkspaceData } from "@/features/token-workspace/types";
import type { AccountSnapshot } from "@/features/account/types";
import type { IssueChallengeInput, VerifyChallengeInput, WalletAuthChallenge, AuthSession } from "@/server/auth/types";
import type { ClaimIntentInput, ExecutionReceiptInput, LaunchIntentInput, ReleaseVestingIntentInput, TradeIntentInput, WalletTransactionIntent } from "@/server/integrations/contracts/types";

export interface AuthService {
  issueChallenge(input: IssueChallengeInput): Promise<WalletAuthChallenge>;
  verifyChallenge(input: VerifyChallengeInput): Promise<{ session: AuthSession; sessionToken: string }>;
}
export interface MarketService { listTokens(): Promise<readonly MarketToken[]>; getTokenWorkspace(symbol: string): Promise<TokenWorkspaceData | null>; }
export interface ActivityService { getSnapshot(): Promise<ActivitySnapshot>; }
export interface LeaderboardService { getSnapshot(): Promise<LeaderboardSnapshot>; }
export interface CommunityService { listRooms(walletAddress?: `0x${string}`): Promise<readonly CommunityRoom[]>; listPulse(): Promise<readonly import("@/features/community/types").CommunityPulseItem[]>; getVerifiedTrades24h(): Promise<number>; getRoom(symbol: string, walletAddress?: `0x${string}`): Promise<CommunityRoomDetail | null>; sendMessage(walletAddress: `0x${string}`, input: SendCommunityMessageInput): Promise<{ accepted: boolean; messageId: string }>; markRoomRead(walletAddress: `0x${string}`, symbol: string): Promise<{ accepted: boolean }>; setFollowing(walletAddress: `0x${string}`, symbol: string, following: boolean): Promise<{ accepted: boolean; following: boolean }>; reportMessage(walletAddress: `0x${string}`, messageId: string): Promise<{ accepted: boolean }>; }
export interface RewardsService { getSnapshot(walletAddress?: `0x${string}`): Promise<RewardsSnapshot>; verifyTask(walletAddress: `0x${string}`, taskId: RewardTaskId, evidence?: Record<string, unknown>): Promise<{ verified: boolean; awardedPoints: number }>; }
export interface AccountService { getSnapshot(walletAddress: `0x${string}`): Promise<AccountSnapshot>; }
export interface LaunchService { submit(walletAddress: `0x${string}`, request: TokenLaunchRequest, idempotencyKey: string): Promise<TokenLaunchResult>; }
export interface AdminService { authorize(walletAddress: `0x${string}`): Promise<AdminAuthorizationState>; getSnapshot(): Promise<AdminSnapshot>; execute(walletAddress: `0x${string}`, request: AdminActionRequest, idempotencyKey: string): Promise<AdminActionResult>; }
export interface ExecutionService { prepareLaunch(walletAddress: `0x${string}`, input: LaunchIntentInput): Promise<WalletTransactionIntent>; prepareTrade(walletAddress: `0x${string}`, input: TradeIntentInput): Promise<WalletTransactionIntent>; prepareClaim(walletAddress: `0x${string}`, input: ClaimIntentInput): Promise<WalletTransactionIntent>; prepareReleaseVesting(walletAddress: `0x${string}`, input: ReleaseVestingIntentInput): Promise<WalletTransactionIntent>; recordSubmission(walletAddress: `0x${string}`, input: ExecutionReceiptInput): Promise<WalletTransactionIntent>; }

export interface RpillBackendServices {
  auth: AuthService;
  market: MarketService;
  activity: ActivityService;
  leaderboard: LeaderboardService;
  community: CommunityService;
  rewards: RewardsService;
  account: AccountService;
  launch: LaunchService;
  admin: AdminService;
  execution: ExecutionService;
}
