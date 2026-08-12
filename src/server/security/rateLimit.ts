export type RateLimitBucket = "public-read" | "auth" | "authenticated-write" | "admin-write";

export interface RateLimitPolicy {
  bucket: RateLimitBucket;
  limit: number;
  windowSeconds: number;
}

export const RATE_LIMIT_POLICIES: Record<RateLimitBucket, RateLimitPolicy> = {
  "public-read": { bucket: "public-read", limit: 120, windowSeconds: 60 },
  auth: { bucket: "auth", limit: 20, windowSeconds: 60 },
  "authenticated-write": { bucket: "authenticated-write", limit: 60, windowSeconds: 60 },
  "admin-write": { bucket: "admin-write", limit: 30, windowSeconds: 60 },
};

export interface RateLimitDecision { allowed: boolean; remaining: number; resetAt: string; }
export interface RateLimitStore { consume(key: string, policy: RateLimitPolicy): Promise<RateLimitDecision>; }
