import type { AdminService } from "@/server/services/contracts";
import type { AdminSnapshot, AdminAuthorizationState, AdminRisk } from "@/features/admin/types";
import type { AdminActionRequest, AdminActionResult } from "@/features/admin/adapters/AdminActionAdapter";
import { ApiForbiddenError, ApiValidationError, BackendUnavailableError } from "@/server/api/errors";
import { query, withTransaction } from "@/server/db/pool";
import { getBackendCapabilitySnapshot } from "@/server/config/env";
import { networkNameForChain, shortenAddress, walletIdentityId } from "@/server/db/helpers";

const WRITE_PERMISSIONS:Record<string,string>={"resolve.report":"moderation:write","approve.launch":"launch:review","reject.launch":"launch:review","pause.user":"users:write","resume.user":"users:write"};
function risk(value:string):AdminRisk{return (["low","medium","high","critical"] as string[]).includes(value)?value as AdminRisk:"medium";}

export class PostgresAdminService implements AdminService {
  async authorize(walletAddress:`0x${string}`):Promise<AdminAuthorizationState>{const r=await query<{role:string;permissions:string[];active:boolean}>(`SELECT a.role,a.permissions,a.active FROM admin_roles a JOIN wallet_identities w ON w.id=a.wallet_identity_id WHERE lower(w.wallet_address)=lower($1)`,[walletAddress]);const row=r.rows[0];return row?.active?{authorized:true,mode:"production",subject:walletAddress,reason:row.role}:{authorized:false,mode:"production",subject:walletAddress,reason:"No active server-side admin role."};}

  async getSnapshot():Promise<AdminSnapshot>{
    const [launches,tokens,users,moderation,transactions,team,audit,season,kpi]=await Promise.all([
      query<any>(`SELECT l.id,l.requested_symbol,w.wallet_address,l.chain_id,l.risk,l.review_status,l.created_at,(l.request_json->'details'->>'name') token_name FROM token_launches l JOIN wallet_identities w ON w.id=l.creator_wallet_id ORDER BY l.created_at DESC LIMIT 100`),
      query<any>(`SELECT t.id,t.name,t.symbol,t.chain_id,w.wallet_address creator,t.status,t.risk,COALESCE(s.market_cap_usd,0)::text market_cap_usd FROM tokens t LEFT JOIN wallet_identities w ON w.id=t.creator_wallet_id LEFT JOIN LATERAL(SELECT market_cap_usd FROM token_market_snapshots s WHERE s.token_id=t.id ORDER BY captured_at DESC LIMIT 1)s ON true ORDER BY t.updated_at DESC LIMIT 200`),
      query<any>(`SELECT w.id,w.wallet_address,w.status,COALESCE(a.role,'user') admin_role,(SELECT COUNT(*) FROM tokens t WHERE t.creator_wallet_id=w.id)::text created_tokens FROM wallet_identities w LEFT JOIN admin_roles a ON a.wallet_identity_id=w.id ORDER BY w.last_seen_at DESC LIMIT 200`),
      query<any>(`SELECT m.id,t.symbol room,w.wallet_address reporter,m.reason,m.risk,m.status,m.created_at FROM moderation_reports m JOIN community_messages cm ON cm.id=m.message_id JOIN community_rooms r ON r.id=cm.room_id JOIN tokens t ON t.id=r.token_id JOIN wallet_identities w ON w.id=m.reporter_wallet_id ORDER BY m.created_at DESC LIMIT 100`),
      query<any>(`SELECT tr.id,tr.side kind,w.wallet_address,tr.eth_amount_raw::text amount,tr.chain_id,tr.finality status,tr.occurred_at FROM trades tr LEFT JOIN wallet_identities w ON w.id=tr.wallet_identity_id ORDER BY tr.occurred_at DESC LIMIT 100`),
      query<any>(`SELECT a.wallet_identity_id id,w.wallet_address,a.role,a.permissions,a.active FROM admin_roles a JOIN wallet_identities w ON w.id=a.wallet_identity_id ORDER BY a.granted_at`),
      query<any>(`SELECT l.id,w.wallet_address actor,l.action,l.target,l.result,l.created_at FROM admin_audit_logs l LEFT JOIN wallet_identities w ON w.id=l.actor_wallet_id ORDER BY l.created_at DESC LIMIT 200`),
      query<any>(`SELECT * FROM reward_seasons ORDER BY season_number DESC LIMIT 1`),
      query<any>(`SELECT (SELECT COUNT(*) FROM token_launches WHERE review_status='pending')::text pending,(SELECT COUNT(*) FROM tokens WHERE status<>'paused')::text active_tokens,(SELECT COUNT(*) FROM moderation_reports WHERE status='pending')::text reports`),
    ]);
    const caps=getBackendCapabilitySnapshot();const capEntries=Object.entries(caps);
    const s=season.rows[0];
    return{integrationMode:"production",generatedAt:new Date().toISOString(),kpis:[{label:"Pending launches",value:kpi.rows[0]?.pending??"0",detail:"Awaiting server-side review"},{label:"Active tokens",value:kpi.rows[0]?.active_tokens??"0",detail:"Indexed token records"},{label:"Open moderation",value:kpi.rows[0]?.reports??"0",detail:"Pending reports"},{label:"Backend capabilities",value:`${capEntries.filter(([,v])=>v).length}/${capEntries.length}`,detail:"Configured production integrations"}],
      launchRequests:launches.rows.map((l:any)=>({id:l.id,token:l.token_name||l.requested_symbol,symbol:l.requested_symbol,creator:l.wallet_address,chain:networkNameForChain(Number(l.chain_id)),risk:risk(l.risk),status:l.review_status,submittedAt:l.created_at.toISOString()})),
      tokens:tokens.rows.map((t:any)=>({id:t.id,name:t.name,symbol:t.symbol,chain:networkNameForChain(Number(t.chain_id)),creator:t.creator??"Unknown",status:t.status==='paused'?"paused":"active",risk:risk(t.risk),marketCapUsd:Number(t.market_cap_usd)})),
      users:users.rows.map((u:any)=>({id:u.id,label:shortenAddress(u.wallet_address),wallet:u.wallet_address,role:u.admin_role==='moderator'?"moderator":Number(u.created_tokens)>0?"creator":"user",status:u.status,createdTokens:Number(u.created_tokens)})),treasury:[],
      rewards:s?{season:`Season ${s.season_number}`,phase:s.status,pool:`${s.pool_amount_raw} raw RPILL`,pointsIssued:"Ledger-backed",claimsStatus:s.status==='claiming'?"open":s.status==='snapshot'?"scheduled":"closed"}:{season:"No season",phase:"unconfigured",pool:"0",pointsIssued:"0",claimsStatus:"closed"},
      moderation:moderation.rows.map((m:any)=>({id:m.id,room:m.room,reporter:m.reporter,reason:m.reason,risk:risk(m.risk),status:m.status,submittedAt:m.created_at.toISOString()})),
      transactions:transactions.rows.map((t:any)=>({id:t.id,kind:t.kind,wallet:t.wallet_address??"Unknown",asset:"ETH",amount:t.amount,chain:networkNameForChain(Number(t.chain_id)),status:t.status==='finalized'||t.status==='confirmed'?"confirmed":t.status==='removed'?"failed":"pending",timestamp:t.occurred_at.toISOString()})),security:[],
      health:capEntries.map(([service,ok])=>({id:service,service,status:ok?"healthy":"offline",detail:ok?"Configured":"Not configured"})),
      team:team.rows.map((t:any)=>({id:t.id,name:shortenAddress(t.wallet_address),wallet:t.wallet_address,role:t.role,permissions:t.permissions,status:t.active?"active":"paused"})),
      audit:audit.rows.map((a:any)=>({id:a.id,actor:a.actor?shortenAddress(a.actor):"System",action:a.action,target:a.target,result:a.result==='failed'?"blocked":a.result,timestamp:a.created_at.toISOString()}))};
  }

  async execute(walletAddress:`0x${string}`,request:AdminActionRequest,idempotencyKey:string):Promise<AdminActionResult>{
    const auth=await query<{id:string;permissions:string[];role:string;active:boolean}>(`SELECT a.wallet_identity_id id,a.permissions,a.role,a.active FROM admin_roles a JOIN wallet_identities w ON w.id=a.wallet_identity_id WHERE lower(w.wallet_address)=lower($1)`,[walletAddress]);const actor=auth.rows[0];if(!actor?.active)throw new ApiForbiddenError();const permission=WRITE_PERMISSIONS[request.action];if(!permission)throw new BackendUnavailableError(`admin action ${request.action}`);if(actor.role!=="owner"&&!actor.permissions.includes(permission))throw new ApiForbiddenError(`Missing admin permission: ${permission}`);
    const message=await withTransaction(async client=>{let result="completed";let message="Action completed.";
      if(request.action==="resolve.report"){const u=await client.query("UPDATE moderation_reports SET status='resolved',resolved_at=now(),resolved_by_wallet_id=$2 WHERE id=$1 AND status='pending'",[request.target,actor.id]);if(!u.rowCount)throw new ApiValidationError("Pending moderation report not found.");message="Moderation report resolved.";}
      else if(request.action==="approve.launch"||request.action==="reject.launch"){const status=request.action.startsWith("approve")?"approved":"rejected";const u=await client.query("UPDATE token_launches SET review_status=$2,updated_at=now() WHERE id=$1 AND review_status='pending'",[request.target,status]);if(!u.rowCount)throw new ApiValidationError("Pending launch request not found.");message=`Launch request ${status}.`;}
      else if(request.action==="pause.user"||request.action==="resume.user"){const status=request.action.startsWith("pause")?"paused":"active";const u=await client.query("UPDATE wallet_identities SET status=$2 WHERE id=$1",[request.target,status]);if(!u.rowCount)throw new ApiValidationError("Wallet identity not found.");if(status==='paused')await client.query("UPDATE auth_sessions SET revoked_at=now() WHERE wallet_identity_id=$1 AND revoked_at IS NULL",[request.target]);message=`User access ${status}.`;}
      else throw new BackendUnavailableError(`admin action ${request.action}`);
      await client.query(`INSERT INTO admin_audit_logs(actor_wallet_id,action,target,result,request_id,metadata) VALUES($1,$2,$3,$4,$5,jsonb_build_object('note',$6))`,[actor.id,request.action,request.target,result,idempotencyKey,request.note??null]);return message;});return{ok:true,mode:"production",message};
  }
}
