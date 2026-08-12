import { apiOk, withApiErrors } from "@/server/api/response";
import { readJsonBody } from "@/server/api/body";
import { ApiValidationError } from "@/server/api/errors";
import { getBackendServices } from "@/server/runtime/backend";
import { requireTrustedOrigin } from "@/server/runtime/origin";
import { requireApiRateLimit } from "@/server/runtime/security";
import { requireSession } from "@/server/runtime/session";
export async function POST(request:Request){return withApiErrors(async()=>{requireTrustedOrigin(request);await requireApiRateLimit(request,"authenticated-write");const session=await requireSession(request);const body=await readJsonBody<{launchId?:string}>(request,4096);if(!body.launchId)throw new ApiValidationError("launchId is required.");return apiOk(await getBackendServices().execution.prepareLaunch(session.walletAddress,{launchId:body.launchId}),201);});}
