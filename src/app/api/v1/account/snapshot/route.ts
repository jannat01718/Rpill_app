import { requireApiRateLimit } from "@/server/runtime/security";
import { apiOk, withApiErrors } from "@/server/api/response";
import { getBackendServices } from "@/server/runtime/backend";
import { requireSession } from "@/server/runtime/session";

export async function GET(request: Request) {
  return withApiErrors(async () => {
    await requireApiRateLimit(request, "public-read");
    const backendServices = getBackendServices();
    const session = await requireSession(request);
    return apiOk(await backendServices.account.getSnapshot(session.walletAddress));
  });
}
