import type { ApiFailure, ApiResult } from "@/contracts/api";

export class RpillApiClientError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status: number,
    public readonly retryable = false,
    public readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "RpillApiClientError";
  }
}

async function apiUrl(path: string): Promise<string> {
  if (/^https?:\/\//i.test(path)) return path;
  if (typeof window !== "undefined") return path;

  const configuredBase = process.env.RPILL_INTERNAL_BASE_URL?.trim() || process.env.RPILL_AUTH_URI?.trim();
  let base = configuredBase;

  if (!base) {
    try {
      const { headers } = await import("next/headers");
      const requestHeaders = await headers();
      const host = requestHeaders.get("x-forwarded-host") || requestHeaders.get("host");
      const protocol = requestHeaders.get("x-forwarded-proto") || "http";
      if (host) base = `${protocol}://${host}`;
    } catch {
      // Static generation and isolated scripts have no request headers.
    }
  }

  base ||= `http://127.0.0.1:${process.env.PORT?.trim() || "3000"}`;

  return new URL(path, base.endsWith("/") ? base : `${base}/`).toString();
}

function isApiFailure(value: unknown): value is ApiFailure {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<ApiFailure>;
  return candidate.ok === false && Boolean(candidate.error && typeof candidate.error.code === "string");
}

function fallbackMessage(status: number, statusText: string): string {
  return statusText ? `Rpill API request failed (${status} ${statusText}).` : `Rpill API request failed (${status}).`;
}

/** Fetch a Rpill API route and unwrap the { ok, data } response envelope. */
export async function rpillApiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(await apiUrl(path), {
      ...init,
      credentials: init.credentials ?? "same-origin",
      headers: {
        accept: "application/json",
        ...init.headers,
      },
    });
  } catch (cause) {
    throw new RpillApiClientError(
      cause instanceof Error ? cause.message : "Unable to reach the Rpill API.",
      "network_error",
      0,
      true,
    );
  }

  let payload: unknown = null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (!response.ok || isApiFailure(payload)) {
    if (isApiFailure(payload)) {
      throw new RpillApiClientError(
        payload.error.message,
        payload.error.code,
        response.status,
        payload.error.retryable,
        payload.error.details,
      );
    }
    throw new RpillApiClientError(
      fallbackMessage(response.status, response.statusText),
      `http_${response.status}`,
      response.status,
      response.status >= 500,
    );
  }

  if (payload && typeof payload === "object" && (payload as Partial<ApiResult<T>>).ok === true && "data" in payload) {
    return (payload as { data: T }).data;
  }

  // Allows non-enveloped JSON endpoints if one is introduced later.
  return payload as T;
}
