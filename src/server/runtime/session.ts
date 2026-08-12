import { ApiUnauthorizedError, BackendUnavailableError } from "@/server/api/errors";
import type { AuthSession } from "@/server/auth/types";

export interface SessionResolver { resolve(request: Request): Promise<AuthSession | null>; }
let resolver: SessionResolver | null = null;

/** Infrastructure bootstrap must install a resolver backed by hashed opaque sessions. */
export function configureSessionResolver(next: SessionResolver): void { resolver = next; }

async function ensureResolver(): Promise<void> {
  if (!resolver) {
    const { ensureDefaultInfrastructure } = await import("./defaultInfrastructure");
    ensureDefaultInfrastructure();
  }
}

/** Resolve an existing valid session without forcing authentication. */
export async function resolveSession(request: Request): Promise<AuthSession | null> {
  await ensureResolver();
  if (!resolver) return null;
  const session = await resolver.resolve(request);
  if (!session || new Date(session.expiresAt).getTime() <= Date.now()) return null;
  return session;
}

export async function requireSession(request: Request): Promise<AuthSession> {
  await ensureResolver();
  if (!resolver) throw new BackendUnavailableError("server session resolver");
  const session = await resolveSession(request);
  if (!session) throw new ApiUnauthorizedError();
  return session;
}
