import { requireApiRateLimit } from "@/server/runtime/security";
import { apiOk, withApiErrors } from "@/server/api/response";
import { ApiForbiddenError } from "@/server/api/errors";
import { getBackendServices } from "@/server/runtime/backend";
import { requireSession } from "@/server/runtime/session";

export async function GET(request: Request) {
  return withApiErrors(async () => {
    await requireApiRateLimit(request, "public-read");
    const backendServices = getBackendServices();
    const session = await requireSession(request);
    const authorization = await backendServices.admin.authorize(session.walletAddress);
    if (!authorization.authorized || authorization.mode !== "production") throw new ApiForbiddenError("Trusted admin authorization was not granted.");
    return apiOk(await backendServices.admin.getSnapshot());
  });
}
