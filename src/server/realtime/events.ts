export type RealtimeTopic = `room:${string}` | "market" | "activity" | "rewards";

export type RpillRealtimeEvent =
  | { type: "room.message.created"; topic: `room:${string}`; payload: { roomSymbol: string; messageId: string } }
  | { type: "room.message.moderated"; topic: `room:${string}`; payload: { roomSymbol: string; messageId: string } }
  | { type: "market.token.updated"; topic: "market"; payload: { symbol: string; chainId: number } }
  | { type: "activity.event.created"; topic: "activity"; payload: { eventId: string } }
  | { type: "rewards.points.updated"; topic: "rewards"; payload: { walletAddress: `0x${string}` } };

export interface RealtimePublisher { publish(event: RpillRealtimeEvent): Promise<void>; }
