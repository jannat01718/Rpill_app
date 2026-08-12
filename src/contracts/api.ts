export interface ApiMeta {
  requestId: string;
  generatedAt: string;
}

export interface ApiSuccess<T> {
  ok: true;
  data: T;
  meta: ApiMeta;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  retryable: boolean;
  details?: Record<string, unknown>;
}

export interface ApiFailure {
  ok: false;
  error: ApiErrorBody;
  meta: ApiMeta;
}

export type ApiResult<T> = ApiSuccess<T> | ApiFailure;

export interface CursorPage<T> {
  items: readonly T[];
  nextCursor?: string;
}

export interface BackendCapabilitySnapshot {
  database: boolean;
  indexer: boolean;
  realtime: boolean;
  priceOracle: boolean;
  socialVerification: boolean;
  objectStorage: boolean;
  adminAuthorization: boolean;
  tokenFactory: boolean;
  bondingCurve: boolean;
  dexExecution: boolean;
  claimsSettlement: boolean;
}

export interface HealthPayload {
  service: "rpill-api";
  status: "ok" | "degraded";
  version: string;
  capabilities: BackendCapabilitySnapshot;
}
