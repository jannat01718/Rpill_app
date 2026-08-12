import { apiOk, withApiErrors } from "@/server/api/response";
import { readJsonBody } from "@/server/api/body";
import { ApiValidationError } from "@/server/api/errors";
import { getBackendServices } from "@/server/runtime/backend";
import { requireTrustedOrigin } from "@/server/runtime/origin";
import { requireApiRateLimit } from "@/server/runtime/security";
import { requireSession } from "@/server/runtime/session";
export async function POST(request:Request){return withApiErrors(async()=>{requireTrustedOrigin(request);await requireApiRateLimit(request,"authenticated-write");const session=await requireSession(request);const body=await readJsonBody<{chainId?:number;symbol?:string;side?:"buy"|"sell";amountRaw?:string;slippageBps?:number}>(request,8192);if(!Number.isInteger(body.chainId)||!body.symbol||!body.side||!body.amountRaw||body.slippageBps===undefined)throw new ApiValidationError("chainId, symbol, side, amountRaw and slippageBps are required.");return apiOk(await getBackendServices().execution.prepareTrade(session.walletAddress,{chainId:body.chainId!,symbol:body.symbol,side:body.side,amountRaw:body.amountRaw,slippageBps:body.slippageBps}),201);});}
