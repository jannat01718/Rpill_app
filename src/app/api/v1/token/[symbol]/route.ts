import { requireApiRateLimit } from "@/server/runtime/security";
import { apiOk, withApiErrors } from "@/server/api/response";
import { getBackendServices } from "@/server/runtime/backend";

export async function GET(request: Request, context: { params: Promise<{ symbol: string }> }) {
  return withApiErrors(async () => {
    await requireApiRateLimit(request, "public-read");
    const backendServices = getBackendServices();
    const { symbol } = await context.params;
    return apiOk(await backendServices.market.getTokenWorkspace(symbol));
  });
}
