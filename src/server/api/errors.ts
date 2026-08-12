export class BackendUnavailableError extends Error {
  readonly code = "integration_not_configured";
  readonly status = 503;
  constructor(readonly integration: string) {
    super(`${integration} integration is not configured.`);
  }
}

export class ApiUnauthorizedError extends Error {
  readonly code = "unauthorized";
  readonly status = 401;
  constructor(message = "Authentication is required.") { super(message); }
}

export class ApiForbiddenError extends Error {
  readonly code = "forbidden";
  readonly status = 403;
  constructor(message = "This action is not authorized.") { super(message); }
}

export class ApiValidationError extends Error {
  readonly code = "validation_error";
  readonly status = 400;
  constructor(message: string, readonly details?: Record<string, unknown>) { super(message); }
}

export class ApiRateLimitError extends Error {
  readonly code = "rate_limited";
  readonly status = 429;
  constructor(message = "Too many requests. Try again later.") { super(message); }
}

export class ApiConflictError extends Error {
  readonly code = "conflict";
  readonly status = 409;
  constructor(message = "The request conflicts with existing state.") { super(message); }
}
