# Stage 15 security model

- Authentication is wallet challenge/response. Signing the login challenge **never authorizes a transaction**.
- Challenges are single-use, expire after five minutes and must be persisted server-side.
- Sessions are opaque random tokens; store only a SHA-256 token hash in the database.
- Admin authorization is server-side RBAC/contract policy, never a client-side address allow-list.
- State-changing endpoints require authentication, CSRF/origin protection where cookie sessions are used, rate limiting and idempotency for financial/privileged operations.
- Social verification evidence is server-side and deduplicated; the browser cannot award itself points.
- Token/ETH values are stored as integer raw units, never IEEE floating point.
- Secrets are server environment variables only; `NEXT_PUBLIC_*` may not contain private API tokens, private keys or settlement credentials.
- Uploads require content-type/size validation, malware scanning policy and content-address/hash verification before public availability.
- Admin/audit logs must be append-oriented and retained independently of UI state.
