import type { WalletAuthChallenge, AuthSession } from "@/server/auth/types";
import type { MarketToken } from "@/features/market/types";
import type { ActivityEvent } from "@/features/activity/types";
import type { CommunityMessage, CommunityRoom } from "@/features/community/types";

export interface AuthRepository {
  saveChallenge(challenge: WalletAuthChallenge): Promise<void>;
  findChallenge(id: string): Promise<WalletAuthChallenge | null>;
  consumeChallenge(id: string): Promise<WalletAuthChallenge | null>;
  saveSession(session: AuthSession, tokenHash: string): Promise<void>;
  findSessionByTokenHash(tokenHash: string): Promise<AuthSession | null>;
  revokeSession(id: string): Promise<void>;
}

export interface MarketRepository {
  listTokens(): Promise<readonly MarketToken[]>;
  findToken(chainId: number, symbol: string): Promise<MarketToken | null>;
}

export interface ActivityRepository { listRecent(limit: number, cursor?: string): Promise<readonly ActivityEvent[]>; }
export interface CommunityRepository {
  listRooms(): Promise<readonly CommunityRoom[]>;
  listMessages(roomSymbol: string, limit: number, cursor?: string): Promise<readonly CommunityMessage[]>;
  insertMessage(message: CommunityMessage): Promise<void>;
}

export interface RepositoryBundle {
  auth: AuthRepository;
  market: MarketRepository;
  activity: ActivityRepository;
  community: CommunityRepository;
}
