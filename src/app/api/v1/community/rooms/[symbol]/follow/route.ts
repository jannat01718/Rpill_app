import { readJsonBody } from "@/server/api/body";
import { ApiValidationError } from "@/server/api/errors";
import { apiOk, withApiErrors } from "@/server/api/response";
import { getBackendServices } from "@/server/runtime/backend";
import { requireTrustedOrigin } from "@/server/runtime/origin";
import { requireApiRateLimit } from "@/server/runtime/security";
import { requireSession } from "@/server/runtime/session";

export async function POST(request: Request, context: { params: Promise<{ symbol: string }> }) {
  return withApiErrors(async () => {
    requireTrustedOrigin(request);
    await requireApiRateLimit(request, "authenticated-write");
    const session = await requireSession(request);
    const { symbol } = await context.params;
    const body = await readJsonBody<{ following?: boolean }>(request, 1_024);
    if (typeof body.following !== "boolean") throw new ApiValidationError("following must be a boolean.");
    return apiOk(await getBackendServices().community.setFollowing(session.walletAddress, symbol, body.following));
  });
}
