import { getRpillChainByNetworkId } from "@/config/chains";
import { HttpWalletExecutionAdapter, ensureBackendWalletSession } from "@/features/execution";
import type { Eip1193RequestProvider } from "@/features/wallet/networkSwitch";
import { rpillApiFetch } from "@/lib/api/rpillApiClient";
import type { TokenLaunchRequest, TokenLaunchResult } from "../types";
import type { TokenFactoryAdapter } from "./TokenFactoryAdapter";

export class HttpTokenFactoryAdapter implements TokenFactoryAdapter {
  readonly kind="production" as const;
  constructor(private readonly provider:Eip1193RequestProvider,private readonly walletAddress:`0x${string}`){}
  async uploadArtwork(file:File,chainId:number):Promise<{objectKey:string;contentType:string;size:number;width:number;height:number}>{await ensureBackendWalletSession(this.provider,this.walletAddress,chainId);const form=new FormData();form.set("artwork",file);return rpillApiFetch("/api/v1/uploads/token-artwork",{method:"POST",body:form});}
  async createToken(request:TokenLaunchRequest):Promise<TokenLaunchResult>{const chain=getRpillChainByNetworkId(request.details.networkId);await ensureBackendWalletSession(this.provider,this.walletAddress,chain.chainId);const persisted=await rpillApiFetch<TokenLaunchResult>("/api/v1/launches",{method:"POST",headers:{"content-type":"application/json","Idempotency-Key":crypto.randomUUID()},body:JSON.stringify(request)});const execution=new HttpWalletExecutionAdapter(this.provider,this.walletAddress);await execution.executeLaunch({launchId:persisted.referenceId},chain.chainId);return persisted;}
}
