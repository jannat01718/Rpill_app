import type { MarketNetworkId } from "@/features/market/types";

export type CommunityFilter = "trending" | "following" | "new" | "mine";
export type CommunityMessageKind = "member" | "creator-announcement" | "verified-trade" | "system";

export interface CommunityRoom {
  symbol: string;
  tokenName: string;
  avatar: string;
  networkId: MarketNetworkId;
  creator: string;
  onlineCount: number;
  memberCount: number;
  unreadCount: number;
  change24h: number;
  curveProgress: number;
  latestMessagePreview: string;
  latestActivityAt: string;
  trendingScore: number;
  following: boolean;
  newLaunch: boolean;
  ownedByCurrentUser: boolean;
}

export interface CommunityStatsSnapshot {
  liveRooms: number;
  onlineMembers: number;
  verifiedTrades24h: number;
  unreadMessages: number;
}

export interface CommunityPulseItem {
  id: string;
  roomSymbol: string;
  label: string;
  detail: string;
  occurredAt: string;
  tone: "neutral" | "success" | "warning";
}

export interface CommunityMessage {
  id: string;
  roomSymbol: string;
  kind: CommunityMessageKind;
  authorLabel: string;
  authorAddress?: string;
  body: string;
  sentAt: string;
  replyToId?: string;
  verifiedTrade?: {
    side: "buy" | "sell";
    amountLabel: string;
  };
  canReport?: boolean;
}

export interface CommunityRoomDetail {
  room: CommunityRoom;
  pinnedAnnouncement?: CommunityMessage;
  messages: readonly CommunityMessage[];
  currentUser: {
    connected: boolean;
    address?: string;
    isCreator: boolean;
  };
}

export interface CommunityQueryState {
  query: string;
  filter: CommunityFilter;
}
