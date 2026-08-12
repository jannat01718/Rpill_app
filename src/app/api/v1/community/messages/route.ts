import { apiOk, withApiErrors } from "@/server/api/response";
import { readJsonBody } from "@/server/api/body";
import { ApiValidationError } from "@/server/api/errors";
import { getBackendServices } from "@/server/runtime/backend";
import { requireTrustedOrigin } from "@/server/runtime/origin";
import { requireApiRateLimit } from "@/server/runtime/security";
import { requireSession } from "@/server/runtime/session";

export async function POST(request: Request) {
  return withApiErrors(async () => {
    requireTrustedOrigin(request);
    await requireApiRateLimit(request, "authenticated-write");
    const session = await requireSession(request);
    const body = await readJsonBody<{ roomSymbol?: string; body?: string; replyToId?: string; asCreatorAnnouncement?: boolean }>(request, 8_192);
    if (!body.roomSymbol || !body.body?.trim() || body.body.length > 280) throw new ApiValidationError("roomSymbol and a 1–280 character message body are required.");
    const result = await getBackendServices().community.sendMessage(session.walletAddress, { roomSymbol: body.roomSymbol, body: body.body, replyToId: body.replyToId, asCreatorAnnouncement: body.asCreatorAnnouncement });
    return apiOk(result, 201);
  });
}
