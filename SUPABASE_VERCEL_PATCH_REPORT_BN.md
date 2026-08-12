# Rpill v0.18.9 — Supabase + Vercel Hosting Patch Report

## উদ্দেশ্য

এই patch-এর লক্ষ্য existing v0.18.9 feature logic অক্ষত রেখে Sepolia/test environment-এ Supabase Free PostgreSQL + Supabase S3 Storage + Vercel Next.js deployment সহজ করা।

## পরিবর্তিত/যোগ করা ফাইল

### নতুন
- `.env.supabase-vercel.example` — hosted test environment template
- `vercel.json` — Vercel install/build configuration
- `.vercelignore` — local/test env files direct Vercel upload থেকে বাদ রাখে
- `SUPABASE_VERCEL_DEPLOYMENT_BN.md` — step-by-step deployment guide
- `SUPABASE_VERCEL_PATCH_REPORT_BN.md` — এই report
- `scripts/hosted-backend-preflight.ts` — hosted DB/migration/module/storage preflight
- `src/app/api/v1/health/hosted-test/route.ts` — remote Sepolia hosted-test readiness probe without weakening full production readiness
- `src/server/config/modulePath.ts` — safe absolute/project-relative integration path resolver

### পরিবর্তিত
- `next.config.ts` — dynamic integration files output tracing include
- `package.json` — `hosted:preflight` script
- `.gitignore` — handoff ZIP-এর test env Git repository-তে accidental commit হওয়া বন্ধ
- `scripts/migrate.ts` — optional `MIGRATION_DATABASE_URL`
- `scripts/migration-status.ts` — optional `MIGRATION_DATABASE_URL`
- `src/server/integrations/contracts/module.ts` — project-relative path support
- `src/server/indexer/projection.ts` — project-relative path support
- `src/server/social/provider.ts` — project-relative path support for a future provider
- `src/server/config/release.ts` — safe relative paths accepted in addition to mounted absolute paths

## Database deployment model

### Vercel web/API runtime
Use Supabase **Transaction Pooler** connection string (port 6543) and:

```text
DATABASE_POOL_MAX=1
DATABASE_SSL_MODE=require
```

### Migrations / long-running local worker
Use Direct connection when networking supports it, otherwise Supabase **Session Pooler** (port 5432). `MIGRATION_DATABASE_URL` lets migrations use this connection without changing the Vercel runtime URL.

## Storage model

The existing `S3CompatibleObjectStorage` implementation was retained. Supabase Storage exposes an AWS SigV4-compatible S3 endpoint, so no Supabase-specific SDK rewrite was required. Create the bucket first, enable S3, and put server-side S3 credentials into the RPILL storage variables.

## Worker model

No attempt was made to convert these long-running commands into Vercel request functions:

```text
npm run worker:indexer
npm run worker:receipts
npm run worker:outbox
```

For the free Sepolia test phase, run indexer + receipts from Termux/PC. Outbox only matters after realtime webhook configuration.

## Security/handoff behavior

`.env.local` and `contracts/.env.sepolia` can remain physically present in this handoff ZIP as requested for experimental continuity. They are now ignored by Git so that importing the project into GitHub/Vercel does not intentionally stage them by default. Production secrets must be entered through Vercel/Supabase settings and rotated separately.

## Verification performed for this patch

- `package.json` JSON parse: PASS
- Modified TS/TSX syntax transpilation: PASS
- Whole project TS/TSX syntax transpilation: **366 files, 0 syntax errors**
- `vercel.json` fields checked against current Vercel project-configuration documentation
- Supabase transaction/session pooler deployment pattern checked against current Supabase database documentation
- Supabase S3 endpoint/authentication pattern checked against current Supabase Storage documentation

### Verification not completed inside the packaging sandbox

A clean online `npm ci`/full Next.js build could not be completed because this container could not complete npm registry dependency retrieval. The source ZIP already carried its prior v0.18.9 verification reports; this patch additionally supplies `vercel.json` install behavior and `npm run hosted:preflight` for the actual hosted environment.

## Important boundary

This is a **hosted Sepolia/test package**, not a claim of mainnet/real-money production readiness. Full production readiness still requires production social verification (if social reward tasks remain), realtime transport if push realtime is required, persistent worker hosting, monitoring/backups, production-grade RPC/secrets, and a separate security/operational review.
