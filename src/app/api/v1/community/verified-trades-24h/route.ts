import { apiOk, withApiErrors } from "@/server/api/response";
import { requireApiRateLimit } from "@/server/runtime/security";
import { getBackendServices } from "@/server/runtime/backend";
export async function GET(request:Request){return withApiErrors(async()=>{await requireApiRateLimit(request,"public-read");return apiOk(await getBackendServices().community.getVerifiedTrades24h());});}
