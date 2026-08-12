import { PostgresAuthRepository } from "@/server/db/repositories/PostgresAuthRepository";
import { PostgresSessionResolver } from "@/server/auth/PostgresSessionResolver";
import { getPostgresRateLimitStore } from "@/server/security/postgresRateLimit";
import { getPostgresIdempotencyStore } from "@/server/security/postgresIdempotency";
import { configureSessionResolver } from "@/server/runtime/session";
import { configureRateLimitStore } from "@/server/runtime/security";
import { configureIdempotencyStore } from "@/server/runtime/idempotency";

let configured = false;

export function ensureDefaultInfrastructure(): void {
  if (configured || !process.env.DATABASE_URL?.trim()) return;
  const authRepository = new PostgresAuthRepository();
  configureSessionResolver(new PostgresSessionResolver(authRepository));
  configureRateLimitStore(getPostgresRateLimitStore());
  configureIdempotencyStore(getPostgresIdempotencyStore());
  configured = true;
}
