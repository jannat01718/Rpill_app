import type { CommunityMessage, CommunityPulseItem, CommunityRoom, CommunityRoomDetail } from "../types";
import type { IntegrationMutationResult } from "@/types/integration";
import { HttpCommunityAdapter } from "./HttpCommunityAdapter";

export interface SendCommunityMessageInput {
  roomSymbol: string;
  body: string;
  replyToId?: string;
  asCreatorAnnouncement?: boolean;
}

export interface CommunityAdapter {
  listRooms(): Promise<readonly CommunityRoom[]>;
  listPulse(): Promise<readonly CommunityPulseItem[]>;
  getVerifiedTrades24h(): Promise<number>;
  getRoom(symbol: string): Promise<CommunityRoomDetail | null>;
  sendMessage(input: SendCommunityMessageInput): Promise<IntegrationMutationResult>;
  markRoomRead(symbol: string): Promise<IntegrationMutationResult>;
  setFollowing(symbol: string, following: boolean): Promise<IntegrationMutationResult>;
  reportMessage(messageId: string): Promise<IntegrationMutationResult>;
}

export const communityAdapter: CommunityAdapter = new HttpCommunityAdapter();
