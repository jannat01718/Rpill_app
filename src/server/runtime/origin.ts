import { ApiForbiddenError, BackendUnavailableError } from "@/server/api/errors";

function allowedOrigins(): Set<string> {
  const raw = process.env.RPILL_ALLOWED_ORIGINS?.trim();
  if (!raw) throw new BackendUnavailableError("trusted Origin policy");
  return new Set(raw.split(",").map((value) => value.trim().replace(/\/$/, "")).filter(Boolean));
}

export function requireTrustedOrigin(request: Request): void {
  const origin = request.headers.get("origin")?.replace(/\/$/, "");
  if (!origin || !allowedOrigins().has(origin)) throw new ApiForbiddenError("Request origin is not allowed.");
}
