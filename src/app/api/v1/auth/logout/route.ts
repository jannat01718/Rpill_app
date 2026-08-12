import { apiOk, withApiErrors } from "@/server/api/response";
import { requireTrustedOrigin } from "@/server/runtime/origin";
import { requireApiRateLimit } from "@/server/runtime/security";
import { requireSession } from "@/server/runtime/session";
import { query } from "@/server/db/pool";
import { clearSessionCookie } from "@/server/auth/sessionToken";
export async function POST(request:Request){return withApiErrors(async()=>{requireTrustedOrigin(request);await requireApiRateLimit(request,"authenticated-write");const session=await requireSession(request);await query("UPDATE auth_sessions SET revoked_at=now() WHERE id=$1 AND revoked_at IS NULL",[session.id]);const response=apiOk({revoked:true});response.headers.append("Set-Cookie",clearSessionCookie());return response;});}
