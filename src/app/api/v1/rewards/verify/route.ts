import { apiOk, withApiErrors } from "@/server/api/response";
import { readJsonBody } from "@/server/api/body";
import { ApiValidationError } from "@/server/api/errors";
import type { RewardTaskId } from "@/features/rewards/types";
import { getBackendServices } from "@/server/runtime/backend";
import { requireTrustedOrigin } from "@/server/runtime/origin";
import { requireApiRateLimit } from "@/server/runtime/security";
import { requireSession } from "@/server/runtime/session";

const taskIds = new Set<RewardTaskId>(["x-follow", "x-post", "x-repost", "telegram"]);
export async function POST(request: Request) {
  return withApiErrors(async () => {
    requireTrustedOrigin(request);
    await requireApiRateLimit(request, "authenticated-write");
    const session = await requireSession(request);
    const body = await readJsonBody<{ taskId?: RewardTaskId; evidence?: Record<string, unknown> }>(request, 16_384);
    if (!body.taskId || !taskIds.has(body.taskId)) throw new ApiValidationError("A supported reward taskId is required.");
    return apiOk(await getBackendServices().rewards.verifyTask(session.walletAddress, body.taskId, body.evidence));
  });
}
