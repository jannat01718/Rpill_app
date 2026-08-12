import type { IndexerSource } from "@/server/indexer/source";
import { PostgresIndexerSink } from "@/server/indexer/PostgresIndexerSink";
import { PostgresWorkerLease } from "./PostgresWorkerLease";
import { query } from "@/server/db/pool";
import { getChainProjectionModule, projectionDb } from "@/server/indexer/projection";
export interface IndexerWorkerOptions{chainId:number;startBlock:bigint;batchSize?:bigint;reorgRewindBlocks?:bigint;holderId:string;}
export class IndexerWorker{
  private readonly sink=new PostgresIndexerSink();
  constructor(private readonly source:IndexerSource,private readonly options:IndexerWorkerOptions){}
  async runOnce():Promise<{fromBlock:bigint;toBlock:bigint;events:number}|null>{const lease=new PostgresWorkerLease(`indexer:${this.options.chainId}`,this.options.holderId,45);if(!await lease.acquire())return null;try{const cp=await query<{cursor_block:string;cursor_block_hash:string|null}>("SELECT cursor_block::text,cursor_block_hash FROM indexer_checkpoints WHERE chain_id=$1",[this.options.chainId]);let cursor=cp.rows[0]?BigInt(cp.rows[0].cursor_block):this.options.startBlock-1n;
    if(cp.rows[0]?.cursor_block_hash){const current=await this.source.getBlockHash(this.options.chainId,cursor);if(current.toLowerCase()!==cp.rows[0].cursor_block_hash!.toLowerCase()){const rewind=this.options.reorgRewindBlocks??20n;cursor=cursor>rewind?cursor-rewind:this.options.startBlock-1n;}}
    const head=await this.source.getFinalizedHead(this.options.chainId);if(!await lease.heartbeat())throw new Error("Indexer worker lease was lost.");if(head<=cursor)return{fromBlock:cursor,toBlock:cursor,events:0};const from=cursor+1n;const batch=this.options.batchSize??500n;const to=head<from+batch-1n?head:from+batch-1n;const events=await this.source.getEvents(this.options.chainId,from,to);if(!await lease.heartbeat())throw new Error("Indexer worker lease was lost.");await this.sink.ingest(events);const projector=await getChainProjectionModule();if(projector&&events.length)await projector.project(events,projectionDb);const hash=await this.source.getBlockHash(this.options.chainId,to);if(!await lease.heartbeat())throw new Error("Indexer worker lease was lost before checkpoint.");await this.sink.saveCheckpoint({chainId:this.options.chainId,cursorBlock:to,cursorBlockHash:hash,finalizedBlock:head,updatedAt:new Date().toISOString()});return{fromBlock:from,toBlock:to,events:events.length};}finally{await lease.release();}}
}
