import type { RewardsService } from "@/server/services/contracts";
import type { RewardsSnapshot, RewardTaskId, CommunityTask, RewardsHistoryEntry } from "@/features/rewards/types";
import { ApiConflictError, BackendUnavailableError } from "@/server/api/errors";
import { query, withTransaction } from "@/server/db/pool";
import { ensureWalletIdentity, newInviteCode, rawToNumber, shortenAddress, walletIdentityId } from "@/server/db/helpers";
import { rewardsProgram, rewardVaultLabels } from "@/config/rewards";
import { getSocialVerificationProvider } from "@/server/social/provider";
import { createHash } from "node:crypto";

const TASKS: readonly {id:RewardTaskId;label:string;detail:string;provider:"x"|"telegram"}[]=[
  {id:"x-follow",label:"Follow Rpill on X",detail:"One verified follow per wallet and social account.",provider:"x"},
  {id:"x-post",label:"Publish the season campaign post",detail:"One verified campaign post during the active season.",provider:"x"},
  {id:"x-repost",label:"Repost the season campaign",detail:"One verified repost during the active season.",provider:"x"},
  {id:"telegram",label:"Join the Rpill Telegram",detail:"One verified membership per wallet and Telegram account.",provider:"telegram"},
] as const;

export class PostgresRewardsService implements RewardsService {
  async getSnapshot(walletAddress?:`0x${string}`):Promise<RewardsSnapshot>{
    const walletId=walletAddress?await walletIdentityId(walletAddress):null;
    const points=walletId?await query<{trading:string;social:string;lifetime:string;season:string;today:string}>(`SELECT
      COALESCE(SUM(points) FILTER(WHERE source_type='trade'),0)::text trading,
      COALESCE(SUM(points) FILTER(WHERE source_type='social'),0)::text social,
      COALESCE(SUM(points),0)::text lifetime,
      COALESCE(SUM(points) FILTER(WHERE season_id=$2),0)::text season,
      COALESCE(COUNT(*) FILTER(WHERE source_type='trade' AND occurred_at>=date_trunc('day',now())),0)::text today
      FROM reward_points_ledger WHERE wallet_identity_id=$1`,[walletId,rewardsProgram.seasonId]):{rows:[{trading:"0",social:"0",lifetime:"0",season:"0",today:"0"}]};
    const p=points.rows[0]??{trading:"0",social:"0",lifetime:"0",season:"0",today:"0"};
    const chart=walletId?await query<{day:Date;points:string}>(`SELECT date_trunc('day',occurred_at) day,COALESCE(SUM(points),0)::text points FROM reward_points_ledger WHERE wallet_identity_id=$1 AND season_id=$2 GROUP BY 1 ORDER BY 1`,[walletId,rewardsProgram.seasonId]):{rows:[]};
    const verified=walletId?await query<{task_id:RewardTaskId}>(`SELECT task_id FROM social_task_verifications WHERE wallet_identity_id=$1 AND season_id=$2 AND status='verified'`,[walletId,rewardsProgram.seasonId]):{rows:[]};
    const completed=new Set(verified.rows.map(r=>r.task_id));
    const tasks:CommunityTask[]=TASKS.map(t=>({id:t.id,label:t.label,detail:t.detail,rewardPoints:rewardsProgram.socialTaskPoints,status:completed.has(t.id)?"verified":"available"}));
    const history=walletId?await query<{id:string;source_type:string;source_key:string;points:number;occurred_at:Date}>(`SELECT id,source_type,source_key,points,occurred_at FROM reward_points_ledger WHERE wallet_identity_id=$1 ORDER BY occurred_at DESC LIMIT 50`,[walletId]):{rows:[]};
    const invite=walletId?await this.ensureReferralCode(walletId):"";
    const referrals=walletId?await query<{wallet_count:string;volume_raw:string}>(`SELECT COUNT(DISTINCT r.referred_wallet_id)::text wallet_count,COALESCE(SUM(t.eth_amount_raw),0)::text volume_raw FROM referrals r LEFT JOIN trades t ON t.wallet_identity_id=r.referred_wallet_id AND t.finality IN ('confirmed','finalized') WHERE r.referrer_wallet_id=$1`,[walletId]):{rows:[{wallet_count:"0",volume_raw:"0"}]};
    const claims=walletId?await query<{id:string;claim_type:string;amount_raw:string;status:string;chain_id:string|null;source_contract_address:string|null;created_at:Date}>(`SELECT id,claim_type,amount_raw::text,status,chain_id::text,source_contract_address,created_at FROM claims WHERE wallet_identity_id=$1 ORDER BY created_at DESC LIMIT 50`,[walletId]):{rows:[]};
    const feeClaims=claims.rows.filter(c=>(c.claim_type==='referral'||c.claim_type==='creator'||c.claim_type==='campaign')&&(c.status==='pending'||c.status==='failed')).map(c=>{const type=c.claim_type as "referral"|"creator"|"campaign";return{id:c.id,chainId:Number(c.chain_id??0),type,label:type==="referral"?"Referral earnings":type==="creator"?"Creator earnings":"Campaign earnings",amountEth:rawToNumber(c.amount_raw,18),sourceVault:type==="referral"?rewardVaultLabels.referralInfluencer:type==="creator"?rewardVaultLabels.creatorEarnings:rewardVaultLabels.communityCampaign,settlementAvailable:Boolean(c.chain_id&&c.source_contract_address)};});
    const hist:RewardsHistoryEntry[]=history.rows.map(h=>({id:h.id,category:h.source_type==="trade"?"trade":"social",label:h.source_key,detail:`${h.source_type} points ledger entry`,points:h.points,occurredAt:h.occurred_at.toISOString(),status:"Pending"}));
    return {identity:{connected:Boolean(walletAddress),displayName:walletAddress?shortenAddress(walletAddress):"Wallet disconnected",...(walletAddress?{address:walletAddress}:{}),networkLabel:"Connected wallet"},points:{season:1,lifetime:Number(p.lifetime),trading:Number(p.trading),social:Number(p.social),pending:0,eligibleTradesToday:Number(p.today)},chart:chart.rows.map(c=>({dateIso:c.day.toISOString(),seasonPoints:Number(c.points)})),tasks,feeClaims,vaults:[],referral:{inviteCode:invite,invitePath:invite?`/ref/${invite}`:"",walletCount:Number(referrals.rows[0]?.wallet_count??0),volumeEth:rawToNumber(referrals.rows[0]?.volume_raw??"0",18),claimableEth:feeClaims.find(c=>c.type==='referral')?.amountEth??0,sourceVault:rewardVaultLabels.referralInfluencer,recentEarnings:[]},history:hist,asOfIso:new Date().toISOString()};
  }

  async verifyTask(walletAddress:`0x${string}`,taskId:RewardTaskId,evidence?:Record<string,unknown>):Promise<{verified:boolean;awardedPoints:number}>{
    const now=Date.now();if(now<Date.parse(rewardsProgram.seasonStartIso)||now>Date.parse(rewardsProgram.seasonEndIso))throw new BackendUnavailableError("active rewards season");
    const task=TASKS.find(t=>t.id===taskId);if(!task)throw new BackendUnavailableError("social verification provider");
    const provider=await getSocialVerificationProvider();
    const decision=await provider.verify({provider:task.provider,taskId,walletAddress,evidence});
    if(!decision.verified||!decision.providerSubject.trim())return{verified:false,awardedPoints:0};
    const walletId=await ensureWalletIdentity(walletAddress);const subjectHash=createHash("sha256").update(`${task.provider}:${decision.providerSubject}`).digest("hex");
    return withTransaction(async client=>{
      const already=await client.query<{status:string}>(`SELECT status FROM social_task_verifications WHERE wallet_identity_id=$1 AND season_id=$2 AND task_id=$3 FOR UPDATE`,[walletId,rewardsProgram.seasonId,taskId]);
      if(already.rows[0]?.status==='verified')return{verified:true,awardedPoints:0};
      const owner=await client.query<{wallet_identity_id:string}>(`SELECT wallet_identity_id FROM provider_links WHERE provider=$1 AND provider_subject_hash=$2 AND revoked_at IS NULL`,[task.provider,subjectHash]);
      if(owner.rows[0]&&owner.rows[0].wallet_identity_id!==walletId)throw new ApiConflictError("This social identity is already linked to another wallet.");
      await client.query(`INSERT INTO provider_links(wallet_identity_id,provider,provider_subject_hash,metadata) VALUES($1,$2,$3,$4::jsonb) ON CONFLICT(wallet_identity_id,provider) DO UPDATE SET provider_subject_hash=excluded.provider_subject_hash,revoked_at=NULL,metadata=excluded.metadata`,[walletId,task.provider,subjectHash,JSON.stringify(decision.publicEvidence??{})]);
      await client.query(`INSERT INTO social_task_verifications(wallet_identity_id,season_id,task_id,provider,provider_subject_hash,status,evidence_json,verified_at) VALUES($1,$2,$3,$4,$5,'verified',$6::jsonb,now()) ON CONFLICT(wallet_identity_id,season_id,task_id) DO UPDATE SET provider_subject_hash=excluded.provider_subject_hash,status='verified',evidence_json=excluded.evidence_json,verified_at=now()`,[walletId,rewardsProgram.seasonId,taskId,task.provider,subjectHash,JSON.stringify(decision.publicEvidence??{})]);
      const points=await client.query<{points:number}>(`INSERT INTO reward_points_ledger(wallet_identity_id,season_id,source_type,source_key,points,metadata) VALUES($1,$2,'social',$3,$4,$5::jsonb) ON CONFLICT(wallet_identity_id,season_id,source_type,source_key) DO NOTHING RETURNING points`,[walletId,rewardsProgram.seasonId,taskId,rewardsProgram.socialTaskPoints,JSON.stringify({provider:task.provider,providerSubjectHash:subjectHash})]);
      await client.query(`INSERT INTO outbox_events(topic,aggregate_key,payload) VALUES('rewards.social.verified',$1,jsonb_build_object('walletId',$1,'taskId',$2,'points',$3))`,[walletId,taskId,points.rows[0]?.points??0]);
      return{verified:true,awardedPoints:points.rows[0]?.points??0};
    });
  }

  private async ensureReferralCode(walletId:string):Promise<string>{
    const existing=await query<{invite_code:string}>("SELECT invite_code FROM referral_codes WHERE wallet_identity_id=$1",[walletId]);if(existing.rows[0])return existing.rows[0].invite_code;
    for(let i=0;i<5;i++){const code=newInviteCode();const inserted=await query<{invite_code:string}>(`INSERT INTO referral_codes(wallet_identity_id,invite_code) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING invite_code`,[walletId,code]);if(inserted.rows[0])return inserted.rows[0].invite_code;}
    const retry=await query<{invite_code:string}>("SELECT invite_code FROM referral_codes WHERE wallet_identity_id=$1",[walletId]);return retry.rows[0]?.invite_code??"";
  }
}
