import { requireApiRateLimit } from "@/server/runtime/security";
import { apiOk, withApiErrors } from "@/server/api/response";
import { getBackendServices } from "@/server/runtime/backend";
import { resolveSession } from "@/server/runtime/session";

export async function GET(request: Request) {
  return withApiErrors(async () => {
    await requireApiRateLimit(request, "public-read");
    const session = await resolveSession(request);
    return apiOk(await getBackendServices().community.listRooms(session?.walletAddress));
  });
}
