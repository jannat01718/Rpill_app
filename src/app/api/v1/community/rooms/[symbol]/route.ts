import { requireApiRateLimit } from "@/server/runtime/security";
import { apiOk, withApiErrors } from "@/server/api/response";
import { getBackendServices } from "@/server/runtime/backend";
import { resolveSession } from "@/server/runtime/session";

export async function GET(request: Request, context: { params: Promise<{ symbol: string }> }) {
  return withApiErrors(async () => {
    await requireApiRateLimit(request, "public-read");
    const session = await resolveSession(request);
    const { symbol } = await context.params;
    return apiOk(await getBackendServices().community.getRoom(symbol, session?.walletAddress));
  });
}
