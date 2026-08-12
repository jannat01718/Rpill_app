export type ActivityEventType = "buy" | "sell" | "launch" | "reward";
export type ActivityVerificationMode = "onchain" | "backend";

export interface ActivityEvent {
  id: string;
  type: ActivityEventType;
  title: string;
  detail: string;
  value: string;
  timeIso: string;
  wallet: string;
  tokenSymbol?: string;
  network: "Sepolia" | "Robinhood" | "Base";
  verification: ActivityVerificationMode;
}

export interface ActivitySnapshot {
  events: readonly ActivityEvent[];
  updatedAtIso: string;
  integrationMode: "indexer";
}

export type ActivityFilter = "all" | ActivityEventType;
