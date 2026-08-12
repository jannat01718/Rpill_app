import { NextResponse } from "next/server";
import type { ApiFailure, ApiSuccess } from "@/contracts/api";
import { ApiConflictError, ApiForbiddenError, ApiRateLimitError, ApiUnauthorizedError, ApiValidationError, BackendUnavailableError } from "./errors";

function requestId(): string {
  return crypto.randomUUID();
}

export function apiOk<T>(data: T, status = 200): NextResponse<ApiSuccess<T>> {
  return NextResponse.json({ ok: true, data, meta: { requestId: requestId(), generatedAt: new Date().toISOString() } }, { status });
}

export function apiFail(error: unknown): NextResponse<ApiFailure> {
  let status = 500;
  let code = "internal_error";
  let message = "The request could not be completed.";
  let retryable = false;
  let details: Record<string, unknown> | undefined;

  if (error instanceof BackendUnavailableError || error instanceof ApiUnauthorizedError || error instanceof ApiForbiddenError || error instanceof ApiValidationError || error instanceof ApiRateLimitError || error instanceof ApiConflictError) {
    status = error.status;
    code = error.code;
    message = error.message;
    retryable = error instanceof BackendUnavailableError;
    if (error instanceof ApiValidationError) details = error.details;
  }

  return NextResponse.json({ ok: false, error: { code, message, retryable, ...(details ? { details } : {}) }, meta: { requestId: requestId(), generatedAt: new Date().toISOString() } }, { status });
}

export async function withApiErrors<T>(work: () => Promise<NextResponse<T>>): Promise<NextResponse<T | ApiFailure>> {
  try { return await work(); } catch (error) { return apiFail(error); }
}
