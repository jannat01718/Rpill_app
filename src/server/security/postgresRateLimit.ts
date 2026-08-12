import type { RateLimitDecision, RateLimitPolicy, RateLimitStore } from "./rateLimit";
import { query } from "@/server/db/pool";

export class PostgresRateLimitStore implements RateLimitStore {
  async consume(key: string, policy: RateLimitPolicy): Promise<RateLimitDecision> {
    const result = await query<{ request_count: number; window_started_at: Date }>(`
      INSERT INTO rate_limit_windows(rate_key, window_started_at, request_count, updated_at)
      VALUES ($1, now(), 1, now())
      ON CONFLICT (rate_key) DO UPDATE SET
        window_started_at = CASE
          WHEN rate_limit_windows.window_started_at <= now() - ($2::int * interval '1 second') THEN now()
          ELSE rate_limit_windows.window_started_at
        END,
        request_count = CASE
          WHEN rate_limit_windows.window_started_at <= now() - ($2::int * interval '1 second') THEN 1
          ELSE rate_limit_windows.request_count + 1
        END,
        updated_at = now()
      RETURNING request_count, window_started_at
    `, [key, policy.windowSeconds]);

    const row = result.rows[0]!;
    const count = Number(row.request_count);
    const resetAt = new Date(row.window_started_at.getTime() + policy.windowSeconds * 1000).toISOString();
    return { allowed: count <= policy.limit, remaining: Math.max(0, policy.limit - count), resetAt };
  }
}

let singleton: PostgresRateLimitStore | null = null;
export function getPostgresRateLimitStore(): PostgresRateLimitStore {
  return singleton ??= new PostgresRateLimitStore();
}
