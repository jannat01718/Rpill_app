import { rpillApiFetch, RpillApiClientError } from "@/lib/api/rpillApiClient";
import type { Eip1193RequestProvider } from "@/features/wallet/networkSwitch";
interface Challenge{id:string;walletAddress:`0x${string}`;chainId:number;message:string;}
interface Session{id:string;walletAddress:`0x${string}`;chainId:number;expiresAt:string;}
export async function ensureBackendWalletSession(provider:Eip1193RequestProvider,walletAddress:`0x${string}`,chainId:number):Promise<Session>{
  try{
    const existing=await rpillApiFetch<Session>("/api/v1/auth/session");
    if(existing.walletAddress.toLowerCase()===walletAddress.toLowerCase()&&existing.chainId===chainId)return existing;
  }catch(error){if(!(error instanceof RpillApiClientError)||!["authentication_required","unauthorized","session_invalid"].includes(error.code))throw error;}
  const challenge=await rpillApiFetch<Challenge>("/api/v1/auth/nonce",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({walletAddress,chainId})});
  const signature=await provider.request({method:"personal_sign",params:[challenge.message,walletAddress]});
  if(typeof signature!=="string"||!signature.startsWith("0x"))throw new Error("Wallet did not return a valid sign-in signature.");
  const verified=await rpillApiFetch<{session:Session}>("/api/v1/auth/verify",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({challengeId:challenge.id,walletAddress,signature})});
  return verified.session;
}
