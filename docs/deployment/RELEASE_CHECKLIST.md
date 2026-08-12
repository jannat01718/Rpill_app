# Rpill Release Checklist

1. Freeze a release commit/tag and record its source revision.
2. Populate `.env.production` from `.env.production.example` using a secret manager.
3. Prefer a committed lockfile and run `npm ci`.
4. Run `npm run typecheck`, `npm test` and `npm run audit:stage18`.
5. Run `npm run db:status`; review pending migrations.
6. Take a PostgreSQL backup/snapshot.
7. Run `npm run db:migrate` as an explicit deployment job, never on request startup.
8. Start web, indexer, receipt and outbox processes.
9. Require `/api/v1/health/live` = 200 and `/api/v1/health/ready` = 200.
10. Run hydrated Playwright E2E across 360/390/412/768/1024/1366/1440/1600/1920.
11. Execute wallet connection and network-switch tests on all supported chains.
12. Execute low-value canary transactions for every enabled contract path.
13. Verify indexer confirmation/reorg handling and transaction-intent matching.
14. Verify social verification, object upload, realtime outbox delivery, claims and admin RBAC.
15. Confirm TLS, database TLS, backups, monitoring, alerting and rollback.
