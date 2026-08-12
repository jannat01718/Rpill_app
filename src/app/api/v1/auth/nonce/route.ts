import { requireApiRateLimit } from "@/server/runtime/security";
import { apiOk, withApiErrors } from "@/server/api/response";
import { readJsonBody } from "@/server/api/body";
import { ApiValidationError } from "@/server/api/errors";
import { getBackendServices } from "@/server/runtime/backend";
import { requireTrustedOrigin } from "@/server/runtime/origin";
import { getServerIntegrationConfig } from "@/server/config/env";
export async function POST(request:Request){return withApiErrors(async()=>{requireTrustedOrigin(request);await requireApiRateLimit(request,"auth");const body=await readJsonBody<{walletAddress?:string;chainId?:number}>(request,8192);if(!body.walletAddress||!/^0x[0-9a-fA-F]{40}$/.test(body.walletAddress)||!Number.isInteger(body.chainId))throw new ApiValidationError("A valid walletAddress and integer chainId are required.");const url=new URL(request.url);const config=getServerIntegrationConfig();const domain=config.authDomain?.trim()||url.host;const uri=config.authUri?.trim()||url.origin;const challenge=await getBackendServices().auth.issueChallenge({walletAddress:body.walletAddress as `0x${string}`,chainId:body.chainId!,domain,uri});return apiOk(challenge,201);});}
