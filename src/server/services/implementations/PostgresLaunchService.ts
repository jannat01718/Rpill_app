import type { LaunchService } from "@/server/services/contracts";
import type { TokenLaunchRequest, TokenLaunchResult } from "@/features/launch/types";
import { ApiValidationError } from "@/server/api/errors";
import { query, withTransaction } from "@/server/db/pool";
import { ensureWalletIdentity, numberToRawString } from "@/server/db/helpers";
import { getRpillChainByNetworkId } from "@/config/chains";
import { launchEconomics, tradingEconomics } from "@/config/economics";
import { isSupportedExecutionNetwork } from "@/config/networks";

export class PostgresLaunchService implements LaunchService {
  async submit(walletAddress:`0x${string}`,request:TokenLaunchRequest,idempotencyKey:string):Promise<TokenLaunchResult>{
    if(!isSupportedExecutionNetwork(request.details.networkId))throw new ApiValidationError("The selected network does not have a verified Rpill execution deployment.");
    const ticker=request.details.ticker.trim().toUpperCase();
    if(!/^[A-Z0-9]{2,8}$/.test(ticker))throw new ApiValidationError("Ticker must contain 2–8 uppercase letters or numbers.");
    if(request.details.name.trim().length<2||request.details.name.trim().length>32)throw new ApiValidationError("Token name must contain 2–32 characters.");
    if(request.details.description.trim().length<20||request.details.description.trim().length>500)throw new ApiValidationError("Description must contain 20–500 characters.");
    if(!request.details.artwork?.objectKey||!request.details.artwork.objectKey.startsWith(`token-artwork/${walletAddress.toLowerCase()}/`))throw new ApiValidationError("A persisted token artwork owned by this wallet is required.");
    if(!request.confirmations.supplyImmutable||!request.confirmations.launchImmutable)throw new ApiValidationError("Both immutable launch confirmations are required.");
    if(request.configuration.creatorAllocationPercent<0||request.configuration.creatorAllocationPercent>launchEconomics.maximumCreatorAllocationPercent)throw new ApiValidationError("Creator allocation exceeds the configured maximum.");
    if(request.configuration.creatorFeePercent<0||request.configuration.creatorFeePercent>tradingEconomics.maxCreatorFeePercent)throw new ApiValidationError("Creator fee exceeds the configured maximum.");
    if(tradingEconomics.platformFeePercent+request.configuration.creatorFeePercent>tradingEconomics.maxTotalFeePercent)throw new ApiValidationError("Total trading fee exceeds the configured maximum.");
    if(request.configuration.initialPurchaseEth!==0)throw new ApiValidationError("Initial purchase must be zero. Complete token creation, then submit the buy as a separate wallet transaction.");
    const chain=getRpillChainByNetworkId(request.details.networkId);
    const existing=await query<{id:string}>("SELECT id FROM tokens WHERE chain_id=$1 AND upper(symbol)=upper($2) UNION ALL SELECT id FROM token_launches WHERE chain_id=$1 AND upper(requested_symbol)=upper($2) AND review_status <> 'rejected' LIMIT 1",[chain.chainId,ticker]);
    if(existing.rows[0])throw new ApiValidationError("This ticker already exists or has an active launch request on the selected network.");
    const walletId=await ensureWalletIdentity(walletAddress);
    const created=await withTransaction(async client=>{
      const replay=await client.query<{id:string;created_at:Date;request_json:TokenLaunchRequest}>("SELECT id,created_at,request_json FROM token_launches WHERE creator_wallet_id=$1 AND idempotency_key=$2",[walletId,idempotencyKey]);
      if(replay.rows[0])return replay.rows[0];
      const inserted=await client.query<{id:string;created_at:Date;request_json:TokenLaunchRequest}>(`INSERT INTO token_launches(creator_wallet_id,chain_id,requested_symbol,creator_allocation_bps,creator_fee_bps,initial_purchase_raw,request_json,idempotency_key,execution_status,review_status)
        VALUES($1,$2,$3,$4,$5,$6,$7::jsonb,$8,'pending','pending') RETURNING id,created_at,request_json`,[
        walletId,chain.chainId,ticker,Math.round(request.configuration.creatorAllocationPercent*100),Math.round(request.configuration.creatorFeePercent*100),numberToRawString(request.configuration.initialPurchaseEth,18),JSON.stringify(request),idempotencyKey]);
      await client.query("INSERT INTO outbox_events(topic,aggregate_key,payload) VALUES('launch.request.created',$1,jsonb_build_object('launchId',$1,'symbol',$2,'chainId',$3))",[inserted.rows[0]!.id,ticker,chain.chainId]);
      return inserted.rows[0]!;
    });
    return{adapter:"production",referenceId:created.id,createdAtIso:created.created_at.toISOString(),request:created.request_json};
  }
}
