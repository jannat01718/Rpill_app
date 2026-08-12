import { randomUUID } from "node:crypto";
import { withTransaction } from "@/server/db/pool";
import type { RealtimeTransport } from "@/server/realtime/transport";

interface OutboxRow{id:string;topic:string;aggregate_key:string;payload:Record<string,unknown>;created_at:Date;}

export function outboxRetryDelaySeconds(attempts:number):number{
  return Math.min(300,Math.max(2,2**Math.max(1,attempts)));
}

export class OutboxWorker{
  private readonly holder=`outbox:${process.pid}:${randomUUID()}`;
  constructor(private readonly transport:RealtimeTransport,private readonly batchSize=50){}

  async runOnce():Promise<{published:number;failed:number}>{
    let published=0,failed=0;
    for(let i=0;i<this.batchSize;i++){
      const claimed=await withTransaction(async client=>{
        const row=await client.query<OutboxRow>(`SELECT id,topic,aggregate_key,payload,created_at FROM outbox_events WHERE published_at IS NULL AND (locked_until IS NULL OR locked_until<now()) ORDER BY created_at FOR UPDATE SKIP LOCKED LIMIT 1`);
        if(!row.rows[0])return null;
        await client.query("UPDATE outbox_events SET attempts=attempts+1,last_error=NULL,locked_by=$2,locked_until=now()+interval '30 seconds' WHERE id=$1",[row.rows[0].id,this.holder]);
        return row.rows[0];
      });
      if(!claimed)break;
      try{
        await this.transport.publish({id:claimed.id,topic:claimed.topic,aggregateKey:claimed.aggregate_key,payload:claimed.payload,createdAt:claimed.created_at.toISOString()});
        await withTransaction(client=>client.query("UPDATE outbox_events SET published_at=now(),last_error=NULL,locked_by=NULL,locked_until=NULL WHERE id=$1 AND locked_by=$2",[claimed.id,this.holder]).then(()=>undefined));
        published++;
      }catch(error){
        const message=error instanceof Error?error.message:"Realtime publish failed";
        await withTransaction(async client=>{
          const current=await client.query<{attempts:number}>("SELECT attempts FROM outbox_events WHERE id=$1 AND locked_by=$2",[claimed.id,this.holder]);
          const delay=outboxRetryDelaySeconds(current.rows[0]?.attempts??1);
          await client.query("UPDATE outbox_events SET last_error=$2,locked_by=NULL,locked_until=now()+($4::int*interval '1 second') WHERE id=$1 AND locked_by=$3",[claimed.id,message.slice(0,1000),this.holder,delay]);
        });
        failed++;
      }
    }
    return{published,failed};
  }
}
