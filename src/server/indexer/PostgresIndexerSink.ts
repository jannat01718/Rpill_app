import type { IndexedChainEvent, IndexerCheckpoint, IndexerSink } from "./types";
import { withTransaction } from "@/server/db/pool";

export class PostgresIndexerSink implements IndexerSink {
  async ingest(events:readonly IndexedChainEvent[]):Promise<void>{if(!events.length)return;await withTransaction(async client=>{for(const e of events){await client.query(`INSERT INTO chain_events(chain_id,block_number,block_hash,transaction_hash,log_index,contract_address,topic0,payload,finality,observed_at)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10)
      ON CONFLICT(chain_id,transaction_hash,log_index) DO UPDATE SET block_number=excluded.block_number,block_hash=excluded.block_hash,contract_address=excluded.contract_address,topic0=excluded.topic0,payload=excluded.payload,finality=excluded.finality,observed_at=excluded.observed_at`,[e.chainId,e.blockNumber.toString(),e.blockHash,e.transactionHash,e.logIndex,e.address,e.topic0,JSON.stringify(e.payload),e.finality,e.observedAt]);}});}
  async markBlockRemoved(chainId:number,blockNumber:bigint,blockHash:`0x${string}`):Promise<void>{await withTransaction(async client=>{await client.query("UPDATE chain_events SET finality='removed',observed_at=now() WHERE chain_id=$1 AND block_number=$2 AND block_hash=$3",[chainId,blockNumber.toString(),blockHash]);await client.query("INSERT INTO outbox_events(topic,aggregate_key,payload) VALUES('indexer.block.removed',$1,jsonb_build_object('chainId',$2,'blockNumber',$3,'blockHash',$4))",[`${chainId}:${blockNumber}`,chainId,blockNumber.toString(),blockHash]);});}
  async saveCheckpoint(c:IndexerCheckpoint):Promise<void>{await withTransaction(async client=>{await client.query(`INSERT INTO indexer_checkpoints(chain_id,cursor_block,cursor_block_hash,finalized_block,updated_at) VALUES($1,$2,$3,$4,$5)
    ON CONFLICT(chain_id) DO UPDATE SET cursor_block=excluded.cursor_block,cursor_block_hash=excluded.cursor_block_hash,finalized_block=excluded.finalized_block,updated_at=excluded.updated_at`,[c.chainId,c.cursorBlock.toString(),c.cursorBlockHash??null,c.finalizedBlock.toString(),c.updatedAt]);});}
}
