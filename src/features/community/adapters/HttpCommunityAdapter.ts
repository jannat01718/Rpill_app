import { rpillApiFetch } from "@/lib/api/rpillApiClient";
import type { IntegrationMutationResult } from "@/types/integration";
import type { CommunityMessage, CommunityPulseItem, CommunityRoom, CommunityRoomDetail } from "../types";
import type { CommunityAdapter, SendCommunityMessageInput } from "./CommunityAdapter";

export class HttpCommunityAdapter implements CommunityAdapter {
  listRooms(): Promise<readonly CommunityRoom[]> { return rpillApiFetch<readonly CommunityRoom[]>("/api/v1/community/rooms"); }
  listPulse(): Promise<readonly CommunityPulseItem[]> { return rpillApiFetch<readonly CommunityPulseItem[]>("/api/v1/community/pulse"); }
  getVerifiedTrades24h(): Promise<number> { return rpillApiFetch<number>("/api/v1/community/verified-trades-24h"); }
  getRoom(symbol: string): Promise<CommunityRoomDetail | null> { return rpillApiFetch<CommunityRoomDetail | null>(`/api/v1/community/rooms/${encodeURIComponent(symbol)}`); }
  async sendMessage(input: SendCommunityMessageInput): Promise<IntegrationMutationResult> {
    await rpillApiFetch<{ accepted: boolean; messageId: string }>("/api/v1/community/messages", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) });
    return { accepted: true, adapter: "production" };
  }
  async markRoomRead(symbol: string): Promise<IntegrationMutationResult> {
    await rpillApiFetch<{ accepted: boolean }>(`/api/v1/community/rooms/${encodeURIComponent(symbol)}/read`, { method: "POST" });
    return { accepted: true, adapter: "production" };
  }
  async setFollowing(symbol: string, following: boolean): Promise<IntegrationMutationResult> {
    const result = await rpillApiFetch<{ accepted: boolean; following: boolean }>(`/api/v1/community/rooms/${encodeURIComponent(symbol)}/follow`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ following }) });
    return { accepted: result.accepted, adapter: "production", message: result.following ? "Following room." : "Room unfollowed." };
  }
  async reportMessage(messageId: string): Promise<IntegrationMutationResult> {
    await rpillApiFetch<{ accepted: boolean }>(`/api/v1/community/messages/${encodeURIComponent(messageId)}/report`, { method: "POST" });
    return { accepted: true, adapter: "production" };
  }
}
