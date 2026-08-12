import { apiOk, withApiErrors } from "@/server/api/response";
import { requireApiRateLimit } from "@/server/runtime/security";
import { requireSession } from "@/server/runtime/session";
export async function GET(request:Request){return withApiErrors(async()=>{await requireApiRateLimit(request,"public-read");return apiOk(await requireSession(request));});}
