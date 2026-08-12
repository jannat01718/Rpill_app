import { apiOk, withApiErrors } from "@/server/api/response";
import { readJsonBody } from "@/server/api/body";
import { ApiValidationError } from "@/server/api/errors";
import { getBackendServices } from "@/server/runtime/backend";
import { requireTrustedOrigin } from "@/server/runtime/origin";
import { requireApiRateLimit } from "@/server/runtime/security";
import { requireSession } from "@/server/runtime/session";
export async function POST(request:Request){return withApiErrors(async()=>{requireTrustedOrigin(request);await requireApiRateLimit(request,"authenticated-write");const session=await requireSession(request);const body=await readJsonBody<{intentId?:string;transactionHash?:string}>(request,8192);if(!body.intentId||!body.transactionHash||!/^0x[0-9a-fA-F]{64}$/.test(body.transactionHash))throw new ApiValidationError("intentId and a valid transactionHash are required.");return apiOk(await getBackendServices().execution.recordSubmission(session.walletAddress,{intentId:body.intentId,transactionHash:body.transactionHash as `0x${string}`}),202);});}
