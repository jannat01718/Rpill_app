import { query } from "@/server/db/pool";
export class PostgresWorkerLease {
  constructor(private readonly leaseKey:string,private readonly holderId:string,private readonly ttlSeconds=30){}
  async acquire():Promise<boolean>{const r=await query(`INSERT INTO worker_leases(lease_key,holder_id,acquired_at,expires_at,heartbeat_at) VALUES($1,$2,now(),now()+($3::int*interval '1 second'),now()) ON CONFLICT(lease_key) DO UPDATE SET holder_id=excluded.holder_id,acquired_at=excluded.acquired_at,expires_at=excluded.expires_at,heartbeat_at=excluded.heartbeat_at WHERE worker_leases.expires_at<now() OR worker_leases.holder_id=$2`,[this.leaseKey,this.holderId,this.ttlSeconds]);return r.rowCount===1;}
  async heartbeat():Promise<boolean>{const r=await query("UPDATE worker_leases SET heartbeat_at=now(),expires_at=now()+($3::int*interval '1 second') WHERE lease_key=$1 AND holder_id=$2",[this.leaseKey,this.holderId,this.ttlSeconds]);return r.rowCount===1;}
  async release():Promise<void>{await query("DELETE FROM worker_leases WHERE lease_key=$1 AND holder_id=$2",[this.leaseKey,this.holderId]);}
}
