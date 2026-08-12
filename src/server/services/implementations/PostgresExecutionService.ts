import { randomUUID } from "node:crypto";
import { ApiValidationError } from "@/server/api/errors";
import { query, withTransaction } from "@/server/db/pool";
import { getContractExecutionModule } from "@/server/integrations/contracts/module";
import { encodeContractCall } from "@/server/integrations/contracts/ViemIntentEncoder";
import type { ClaimIntentInput, ContractCallSpec, ExecutionReceiptInput, LaunchIntentInput, ReleaseVestingIntentInput, TradeIntentInput, WalletTransactionIntent } from "@/server/integrations/contracts/types";
import type { ExecutionService } from "@/server/services/contracts";
import { getVerifiedEthUsdPrice } from "@/server/integrations/evm/oracle";

const INTENT_TTL_MS = 10 * 60_000;
function validRaw(value: string): bigint { if (!/^[0-9]+$/.test(value)) throw new ApiValidationError("amountRaw must be an unsigned base-unit integer string."); return BigInt(value); }
function validSlippage(value: number): number { if (!Number.isInteger(value) || value < 1 || value > 5_000) throw new ApiValidationError("slippageBps must be an integer between 1 and 5000."); return value; }

export class PostgresExecutionService implements ExecutionService {
  async prepareLaunch(walletAddress:`0x${string}`, input:LaunchIntentInput):Promise<WalletTransactionIntent>{
    const exists=await query<{id:string;chain_id:string;creator_allocation_bps:number;creator_fee_bps:number;initial_purchase_raw:string;request_json:{details?:{name?:string;ticker?:string};configuration?:{mode?:"fair"|"creator";maxWalletProtection?:boolean}}}>(`SELECT tl.id,tl.chain_id::text,tl.creator_allocation_bps,tl.creator_fee_bps,tl.initial_purchase_raw::text,tl.request_json FROM token_launches tl JOIN wallet_identities wi ON wi.id=tl.creator_wallet_id WHERE tl.id=$1 AND lower(wi.wallet_address)=lower($2) AND tl.execution_status IN ('pending','failed')`,[input.launchId,walletAddress]);
    const launch=exists.rows[0];
    if(!launch)throw new ApiValidationError("Launch request is not available for this wallet or execution state.");
    const name=launch.request_json?.details?.name?.trim()??"";
    const symbol=launch.request_json?.details?.ticker?.trim().toUpperCase()??"";
    const mode=launch.request_json?.configuration?.mode;
    const maxWalletProtection=Boolean(launch.request_json?.configuration?.maxWalletProtection);
    if(!name||!/^[A-Z0-9]{2,8}$/.test(symbol)||(mode!=="fair"&&mode!=="creator"))throw new ApiValidationError("Stored launch request is missing valid on-chain launch parameters.");
    const chainId=Number(launch.chain_id);
    const spec=await (await getContractExecutionModule()).buildLaunchCall({walletAddress,launchId:input.launchId,chainId,name,symbol,mode,creatorAllocationBps:launch.creator_allocation_bps,creatorFeeBps:launch.creator_fee_bps,maxWalletProtection,initialPurchaseRaw:BigInt(launch.initial_purchase_raw)});
    return this.prepare(walletAddress,"launch",spec,{launchId:input.launchId},chainId);
  }
  async prepareTrade(walletAddress:`0x${string}`, input:TradeIntentInput):Promise<WalletTransactionIntent>{
    const symbol=input.symbol.trim().toUpperCase();if(!/^[A-Z0-9]{2,12}$/.test(symbol))throw new ApiValidationError("A valid token symbol is required.");
    const token=await query<{id:string;contract_address:`0x${string}`;curve_address:`0x${string}`|null}>(`SELECT id,contract_address,curve_address FROM tokens WHERE chain_id=$1 AND upper(symbol)=upper($2) AND status NOT IN ('paused','dex') LIMIT 1`,[input.chainId,symbol]);if(!token.rows[0])throw new ApiValidationError("Token is not available for bonding-curve trading on the requested chain.");
    if(!token.rows[0].curve_address)throw new ApiValidationError("The verified bonding-curve address has not been indexed for this token.");
    const amountRaw=validRaw(input.amountRaw);if(amountRaw<=0n)throw new ApiValidationError("amountRaw must be greater than zero.");
    const slippageBps=validSlippage(input.slippageBps);
    const oracle=await getVerifiedEthUsdPrice(input.chainId);
    const referral=await query<{wallet_address:`0x${string}`}>(`SELECT referrer.wallet_address FROM referrals r JOIN wallet_identities referred ON referred.id=r.referred_wallet_id JOIN wallet_identities referrer ON referrer.id=r.referrer_wallet_id WHERE lower(referred.wallet_address)=lower($1) LIMIT 1`,[walletAddress]);
    const referrerAddress=referral.rows[0]?.wallet_address??"0x0000000000000000000000000000000000000000";
    return this.prepare(walletAddress,"trade",await (await getContractExecutionModule()).buildTradeCall({walletAddress,referrerAddress,symbol,tokenAddress:token.rows[0].contract_address,curveAddress:token.rows[0].curve_address,side:input.side,amountRaw,slippageBps,chainId:input.chainId}),{symbol,side:input.side,amountRaw:input.amountRaw,slippageBps,chainId:input.chainId,referrerAddress,oracleEthUsdE18:oracle.raw.toString()},input.chainId);
  }
  async prepareClaim(walletAddress:`0x${string}`, input:ClaimIntentInput):Promise<WalletTransactionIntent>{
    const exists=await query<{id:string;chain_id:string|null;source_contract_address:`0x${string}`|null}>(`SELECT c.id,c.chain_id::text,c.source_contract_address FROM claims c JOIN wallet_identities wi ON wi.id=c.wallet_identity_id WHERE c.id=$1 AND lower(wi.wallet_address)=lower($2) AND c.status IN ('pending','failed')`,[input.claimId,walletAddress]);
    if(!exists.rows[0])throw new ApiValidationError("Claim is not available for this wallet or settlement state.");
    if(!exists.rows[0].chain_id||!exists.rows[0].source_contract_address)throw new ApiValidationError("This claim does not have a verified on-chain source contract.");
    const chainId=Number(exists.rows[0].chain_id);
    return this.prepare(walletAddress,"claim",await (await getContractExecutionModule()).buildClaimCall({walletAddress,claimId:input.claimId,chainId,sourceContractAddress:exists.rows[0].source_contract_address}),{claimId:input.claimId},chainId);
  }
  async prepareReleaseVesting(walletAddress:`0x${string}`, input:ReleaseVestingIntentInput):Promise<WalletTransactionIntent>{
    const mod=await getContractExecutionModule();if(!mod.buildReleaseVestingCall)throw new ApiValidationError("Vesting release execution is not configured.");
    const exists=await query<{id:string;chain_id:string;vault_address:`0x${string}`|null}>(`SELECT cvs.id,t.chain_id::text,COALESCE(cvs.vault_address,t.vesting_vault_address) vault_address FROM creator_vesting_schedules cvs JOIN wallet_identities wi ON wi.id=cvs.wallet_identity_id JOIN tokens t ON t.id=cvs.token_id WHERE cvs.id=$1 AND lower(wi.wallet_address)=lower($2)`,[input.scheduleId,walletAddress]);
    if(!exists.rows[0])throw new ApiValidationError("Vesting schedule is not available for this wallet.");
    if(!exists.rows[0].vault_address)throw new ApiValidationError("The verified vesting vault address has not been indexed.");
    return this.prepare(walletAddress,"release-vesting",await mod.buildReleaseVestingCall({walletAddress,scheduleId:input.scheduleId,chainId:Number(exists.rows[0].chain_id),vaultAddress:exists.rows[0].vault_address}),{scheduleId:input.scheduleId},Number(exists.rows[0].chain_id));
  }
  async recordSubmission(walletAddress:`0x${string}`, input:ExecutionReceiptInput):Promise<WalletTransactionIntent>{
    if(!/^0x[0-9a-fA-F]{64}$/.test(input.transactionHash))throw new ApiValidationError("A valid transaction hash is required.");
    const row=await withTransaction(async client=>{
      const current=await client.query<{id:string;kind:string;chain_id:string;from_address:string;to_address:string;data_hex:string;value_raw:string;created_at:Date;expires_at:Date;status:string;transaction_hash:string|null}>(`SELECT * FROM transaction_intents WHERE id=$1 AND lower(from_address)=lower($2) FOR UPDATE`,[input.intentId,walletAddress]);
      const r=current.rows[0];if(!r)throw new ApiValidationError("Execution intent was not found for this wallet.");if(r.expires_at.getTime()<Date.now())throw new ApiValidationError("Execution intent has expired.");if(r.status==='confirmed')return r;if(r.status==='submitted'&&r.transaction_hash&&r.transaction_hash.toLowerCase()!==input.transactionHash.toLowerCase())throw new ApiValidationError("This intent is already bound to a different transaction hash.");
      const updated=await client.query<typeof r>(`UPDATE transaction_intents SET status='submitted',transaction_hash=$3,submitted_at=COALESCE(submitted_at,now()),updated_at=now() WHERE id=$1 AND lower(from_address)=lower($2) RETURNING *`,[input.intentId,walletAddress,input.transactionHash]);
      const meta=await client.query<{metadata:Record<string,unknown>}>(`SELECT metadata FROM transaction_intents WHERE id=$1`,[input.intentId]);const metadata=meta.rows[0]?.metadata??{};
      if(r.kind==='launch'&&typeof metadata.launchId==='string')await client.query(`UPDATE token_launches SET execution_status='submitted',transaction_hash=$2,failure_code=NULL,updated_at=now() WHERE id=$1`,[metadata.launchId,input.transactionHash]);
      if(r.kind==='claim'&&typeof metadata.claimId==='string')await client.query(`UPDATE claims SET status='submitted',transaction_hash=$2,updated_at=now() WHERE id=$1`,[metadata.claimId,input.transactionHash]);
      await client.query(`INSERT INTO outbox_events(topic,aggregate_key,payload) VALUES('execution.submitted',$1,jsonb_build_object('intentId',$1,'transactionHash',$2,'kind',$3,'chainId',$4))`,[input.intentId,input.transactionHash,r.kind,r.chain_id]);
      return updated.rows[0]!;
    });
    return this.mapRow(row);
  }
  private async prepare(walletAddress:`0x${string}`,kind:WalletTransactionIntent['kind'],spec:ContractCallSpec,metadata:Record<string,unknown>,expectedChainId?:number):Promise<WalletTransactionIntent>{
    if(expectedChainId!==undefined&&spec.chainId!==expectedChainId)throw new ApiValidationError(`Contract integration returned chain ${spec.chainId}, expected ${expectedChainId}.`);
    const encoded=encodeContractCall(spec);const prerequisites=(spec.prerequisites??[]).map(item=>{if(item.chainId!==spec.chainId)throw new ApiValidationError("A prerequisite transaction returned the wrong chain.");const call=encodeContractCall(item);return{to:call.to,data:call.data,valueRaw:call.valueRaw.toString()};});const id=randomUUID();const now=new Date();const expires=new Date(now.getTime()+INTENT_TTL_MS);
    const inserted=await query<any>(`INSERT INTO transaction_intents(id,kind,chain_id,from_address,to_address,data_hex,value_raw,status,metadata,created_at,expires_at,updated_at) VALUES($1,$2,$3,$4,$5,$6,$7,'prepared',$8::jsonb,$9,$10,$9) RETURNING *`,[id,kind,spec.chainId,walletAddress,encoded.to,encoded.data,encoded.valueRaw.toString(),JSON.stringify(metadata),now,expires]);
    return {...this.mapRow(inserted.rows[0]),...(prerequisites.length?{prerequisites}: {})};
  }
  private mapRow(r:any):WalletTransactionIntent{return{id:r.id,kind:r.kind,chainId:Number(r.chain_id),from:r.from_address,to:r.to_address,data:r.data_hex,valueRaw:String(r.value_raw),createdAt:new Date(r.created_at).toISOString(),expiresAt:new Date(r.expires_at).toISOString(),status:r.status,...(r.transaction_hash?{transactionHash:r.transaction_hash}: {})};}
}
