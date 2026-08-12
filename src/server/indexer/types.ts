export type ChainFinality = "unconfirmed" | "confirmed" | "finalized" | "removed";

export interface IndexedChainEvent {
  chainId: number;
  blockNumber: bigint;
  blockHash: `0x${string}`;
  transactionHash: `0x${string}`;
  logIndex: number;
  address: `0x${string}`;
  topic0: `0x${string}`;
  payload: Record<string, unknown>;
  finality: ChainFinality;
  observedAt: string;
}

export interface IndexerCheckpoint {
  chainId: number;
  cursorBlock: bigint;
  cursorBlockHash?: `0x${string}`;
  finalizedBlock: bigint;
  updatedAt: string;
}

export interface IndexerSink {
  ingest(events: readonly IndexedChainEvent[]): Promise<void>;
  markBlockRemoved(chainId: number, blockNumber: bigint, blockHash: `0x${string}`): Promise<void>;
  saveCheckpoint(checkpoint: IndexerCheckpoint): Promise<void>;
}
