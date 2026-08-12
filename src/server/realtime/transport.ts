export interface RealtimeEnvelope {
  id: string;
  topic: string;
  aggregateKey: string;
  payload: Record<string, unknown>;
  createdAt: string;
}
export interface RealtimeTransport { publish(event: RealtimeEnvelope): Promise<void>; }
