import { ApiRateLimitError, BackendUnavailableError } from "@/server/api/errors";
import { RATE_LIMIT_POLICIES, type RateLimitBucket, type RateLimitStore } from "@/server/security/rateLimit";

let store: RateLimitStore | null = null;

/** Infrastructure bootstrap may configure a persistent Redis/PostgreSQL-backed store. */
export function configureRateLimitStore(next: RateLimitStore): void { store = next; }

function clientKey(request: Request): string {
  // Production ingress must sanitize/overwrite forwarding headers.
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown-client";
}

export async function requireApiRateLimit(request: Request, bucket: RateLimitBucket): Promise<void> {
  if (!store) { const { ensureDefaultInfrastructure } = await import("./defaultInfrastructure"); ensureDefaultInfrastructure(); }

  if (!store) throw new BackendUnavailableError("persistent rate limiter");
  const decision = await store.consume(`${bucket}:${clientKey(request)}`, RATE_LIMIT_POLICIES[bucket]);
  if (!decision.allowed) throw new ApiRateLimitError();
}
