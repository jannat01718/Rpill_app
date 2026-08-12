import { randomUUID } from "node:crypto";
import { query, withTransaction } from "@/server/db/pool";
import { getServerPublicClient } from "@/server/integrations/evm/publicClient";
import { PostgresWorkerLease } from "./PostgresWorkerLease";

interface IntentRow{id:string;kind:"launch"|"trade"|"claim"|"release-vesting";chain_id:string;transaction_hash:`0x${string}`;metadata:Record<string,unknown>;from_address:`0x${string}`;to_address:`0x${string}`;data_hex:`0x${string}`;value_raw:string;}
function sameHex(a:string|undefined,b:string):boolean{return Boolean(a)&&a!.toLowerCase()===b.toLowerCase();}

export class TransactionReceiptWorker{
  private readonly holder=`receipts:${process.pid}:${randomUUID()}`;
  constructor(private readonly limit=50){}

  async runOnce():Promise<{checked:number;confirmed:number;failed:number;pending:number}>{
    const lease=new PostgresWorkerLease("transaction-receipts",this.holder,120);
    if(!await lease.acquire())return{checked:0,confirmed:0,failed:0,pending:0};
    try{
      const rows=await query<IntentRow>(`SELECT id,kind,chain_id::text,transaction_hash,metadata,from_address,to_address,data_hex,value_raw::text FROM transaction_intents WHERE status='submitted' AND transaction_hash IS NOT NULL ORDER BY submitted_at NULLS FIRST,created_at LIMIT $1`,[this.limit]);
      let confirmed=0,failed=0,pending=0;
      for(const intent of rows.rows){
        try{
          const client=getServerPublicClient(Number(intent.chain_id));
          const [receipt,tx]=await Promise.all([client.getTransactionReceipt({hash:intent.transaction_hash}),client.getTransaction({hash:intent.transaction_hash})]);
          if(!await lease.heartbeat())throw new Error("Transaction receipt worker lease was lost.");
          const matches=sameHex(tx.from,intent.from_address)&&sameHex(tx.to,intent.to_address)&&sameHex(tx.input,intent.data_hex)&&BigInt(tx.value??0n)===BigInt(intent.value_raw);
          const ok=receipt.status==='success'&&matches;
          const failureCode=!matches?'intent_mismatch':receipt.status==='success'?null:'transaction_reverted';
          let settled=false;
          await withTransaction(async db=>{
            const updated=await db.query(`UPDATE transaction_intents SET status=$2,confirmed_at=CASE WHEN $2='confirmed' THEN now() ELSE confirmed_at END,failure_code=$3,updated_at=now() WHERE id=$1 AND status='submitted'`,[intent.id,ok?'confirmed':'failed',failureCode]);
            if(!updated.rowCount)return;
            settled=true;
            if(intent.kind==='launch'&&typeof intent.metadata.launchId==='string')await db.query(`UPDATE token_launches SET execution_status=$2,failure_code=$3,updated_at=now() WHERE id=$1`,[intent.metadata.launchId,ok?'confirmed':'failed',failureCode]);
            if(intent.kind==='claim'&&typeof intent.metadata.claimId==='string')await db.query(`UPDATE claims SET status=$2,updated_at=now() WHERE id=$1`,[intent.metadata.claimId,ok?'confirmed':'failed']);
            await db.query(`INSERT INTO outbox_events(topic,aggregate_key,payload) VALUES($1,$2,jsonb_build_object('intentId',$2,'transactionHash',$3,'kind',$4,'chainId',$5,'failureCode',$6))`,[ok?'execution.confirmed':'execution.failed',intent.id,intent.transaction_hash,intent.kind,Number(intent.chain_id),failureCode]);
          });
          if(settled){if(ok)confirmed++;else failed++;}
        }catch(error){
          const message=error instanceof Error?error.message:"";
          if(/not found|could not be found|TransactionReceiptNotFound|TransactionNotFound/i.test(message)){pending++;continue;}
          throw error;
        }
      }
      return{checked:rows.rows.length,confirmed,failed,pending};
    }finally{await lease.release();}
  }
}
