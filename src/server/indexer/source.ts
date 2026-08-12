import type { IndexedChainEvent } from "./types";
export interface IndexerSource {
  getFinalizedHead(chainId:number):Promise<bigint>;
  getBlockHash(chainId:number,blockNumber:bigint):Promise<`0x${string}`>;
  getEvents(chainId:number,fromBlock:bigint,toBlock:bigint):Promise<readonly IndexedChainEvent[]>;
}
export interface IndexerSourceModule { createIndexerSource():Promise<IndexerSource>|IndexerSource; }
