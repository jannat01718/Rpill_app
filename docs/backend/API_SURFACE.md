# Versioned backend surface

Stage 15 establishes `/api/v1` as the compatibility boundary.

## Public/read/auth route skeletons

- `GET /api/v1/health`
- `POST /api/v1/auth/nonce`
- `POST /api/v1/auth/verify`
- `GET /api/v1/market/tokens`
- `GET /api/v1/token/:symbol`
- `GET /api/v1/activity`
- `GET /api/v1/leaderboard`
- `GET /api/v1/community/rooms`
- `GET /api/v1/community/rooms/:symbol`
- `GET /api/v1/rewards/snapshot` — authenticated session
- `GET /api/v1/account/snapshot` — authenticated session
- `GET /api/v1/admin/snapshot` — authenticated + production admin authorization

## State-changing route skeletons

- `POST /api/v1/community/messages` — session + trusted origin + persistent rate limiter
- `POST /api/v1/rewards/verify` — session + trusted origin + persistent rate limiter
- `POST /api/v1/launches` — session + trusted origin + persistent rate limiter + persistent idempotency
- `POST /api/v1/admin/actions` — session + trusted origin + admin authorization + admin rate limit + persistent idempotency

Except `health`, production routes are intentionally fail-closed until their trusted infrastructure is installed. They do **not** fall back to browser/demo fixtures.

Authentication, session resolution, rate limiting, idempotency and backend services are configurable server boundaries. Their default Stage 15 implementations are unavailable rather than permissive.
