import { requireApiRateLimit } from "@/server/runtime/security";
import { apiOk, withApiErrors } from "@/server/api/response";
import { getBackendServices } from "@/server/runtime/backend";
export async function GET(request: Request) { return withApiErrors(async () => { await requireApiRateLimit(request, "public-read"); const backendServices = getBackendServices(); return apiOk(await backendServices.leaderboard.getSnapshot()); }); }
