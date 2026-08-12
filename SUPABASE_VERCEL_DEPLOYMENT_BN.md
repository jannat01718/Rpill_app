# Rpill v0.18.9 — Supabase Free + Vercel Hobby Deployment Guide

এই package-টি **Sepolia/test deployment**-এর জন্য প্রস্তুত করা হয়েছে। এটি real-money production certification নয়।

## Recommended architecture

- **Vercel Hobby**: Next.js UI + Route Handlers/API
- **Supabase Free**: PostgreSQL + S3-compatible Storage
- **Indexer / Receipt / Outbox workers**: প্রথমে Termux/PC-তে চালান; Vercel Function-কে 24/7 worker হিসেবে ব্যবহার করবেন না।

## এই deployment patch-এ কী বদলানো হয়েছে

1. Vercel serverless runtime-এর জন্য project-relative integration module path support যোগ করা হয়েছে।
2. `next.config.ts`-এ `integrations/**/*` output tracing include করা হয়েছে, যাতে dynamic `.mjs` module function bundle-এ থাকে।
3. Runtime DB এবং migration DB আলাদা করার জন্য `MIGRATION_DATABASE_URL` support যোগ করা হয়েছে।
4. Vercel runtime-এর জন্য `DATABASE_POOL_MAX=1` example দেওয়া হয়েছে।
5. `.env.local` এবং `contracts/.env.sepolia` ZIP-এ থাকতে পারে, কিন্তু Git commit এবং direct Vercel upload—দুই জায়গা থেকেই ignore করা হয়েছে।
6. `.env.supabase-vercel.example` এবং `npm run hosted:preflight` যোগ করা হয়েছে।

---

# 1) Supabase project তৈরি

1. Supabase-এ নতুন project তৈরি করুন।
2. Project-এর **Connect** panel থেকে দুইটি connection string নিন:
   - **Transaction pooler / port 6543** → Vercel-এর `DATABASE_URL`
   - **Session pooler / port 5432** অথবা Direct connection → local migration-এর `MIGRATION_DATABASE_URL`
3. Database password URL-এ special character থাকলে dashboard থেকে copy করা connection string সরাসরি ব্যবহার করুন।

### কেন দুইটি URL?

Vercel serverless/transient connection-এর জন্য transaction pooler উপযুক্ত। Migration/advisory-lock flow-এর জন্য session/direct connection বেশি উপযোগী।

---

# 2) Local/Termux থেকে migrations চালান

Project root-এ একটি temporary local env তৈরি করুন অথবা shell-এ values export করুন। ন্যূনতম:

```bash
export MIGRATION_DATABASE_URL='postgresql://...'
export DATABASE_URL='postgresql://...'
export DATABASE_SSL_MODE='require'
```

তারপর:

```bash
npm install --legacy-peer-deps
npm run db:migrate
npm run db:status
```

`0001_initial.sql` migration `pgcrypto` extension তৈরি করে। সব migration `APPLIED` হওয়া দরকার।

---

# 3) Supabase Storage প্রস্তুত করুন

1. Supabase Dashboard → Storage → একটি bucket তৈরি করুন, উদাহরণ: `rpill-test`.
2. Storage S3 protocol enable করুন।
3. Server-side S3 Access Key ID + Secret তৈরি করুন।
4. Dashboard যে **Endpoint** এবং **Region** দেখায় সেটাই ব্যবহার করুন।
5. এই credentials কখনও `NEXT_PUBLIC_*` variable-এ রাখবেন না।

Rpill-এর current S3 implementation path-style URL ব্যবহার করে:

```text
<endpoint>/<bucket>/<object-key>
```

Supabase S3 endpoint এই pattern-এর সঙ্গে compatible।

---

# 4) Vercel environment variables

`.env.supabase-vercel.example` খুলে values বসান। Vercel → Project → Settings → Environment Variables-এ অন্তত এগুলো দিন:

```text
DATABASE_URL
DATABASE_SSL_MODE=require
DATABASE_POOL_MAX=1
RPILL_AUTH_DOMAIN
RPILL_AUTH_URI
RPILL_ALLOWED_ORIGINS
RPILL_RPC_URL_SEPOLIA
NEXT_PUBLIC_SEPOLIA_RPC_URL
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID
RPILL_CONTRACT_EXECUTION_MODULE=integrations/contract-execution.mjs
RPILL_CHAIN_PROJECTOR_MODULE=integrations/chain-projector.mjs
RPILL_INDEXER_WATCH_CONFIG_JSON
RPILL_STORAGE_ENDPOINT
RPILL_STORAGE_BUCKET
RPILL_STORAGE_REGION
RPILL_STORAGE_ACCESS_KEY_ID
RPILL_STORAGE_SECRET_ACCESS_KEY
```

`MIGRATION_DATABASE_URL` Vercel-এ প্রয়োজন নেই; migration local/Termux থেকে চালানোই ভালো।

### Domain values

প্রথম deploy-এর পরে Vercel URL যদি হয়:

```text
rpill-example.vercel.app
```

তাহলে:

```text
RPILL_AUTH_DOMAIN=rpill-example.vercel.app
RPILL_AUTH_URI=https://rpill-example.vercel.app
RPILL_ALLOWED_ORIGINS=https://rpill-example.vercel.app
```

Environment variable পরিবর্তনের পরে redeploy করুন।

---

# 5) Vercel deploy

GitHub ব্যবহার করলে নিশ্চিত করুন `.env.local` এবং `contracts/.env.sepolia` commit হয়নি:

```bash
git status
git check-ignore -v .env.local contracts/.env.sepolia
```

তারপর Vercel-এ repository import করুন। Framework হিসেবে Next.js auto-detect হওয়ার কথা।

Recommended Node runtime: **Node.js 22.x**।

Build command:

```text
npm run build
```

Install command (peer dependency issue হলে):

```text
npm install --legacy-peer-deps
```

---

# 6) Hosted backend preflight

Local/Termux-এ hosted env values loaded অবস্থায় চালান:

```bash
npm run hosted:preflight
```

এটি পরীক্ষা করে:

- PostgreSQL connection
- SSL connection
- `pgcrypto`
- pending migrations
- integration module files
- storage environment completeness

তারপর deployed site-এ health endpoints পরীক্ষা করুন:

```text
/api/v1/health/live
/api/v1/health/hosted-test
```

`/api/v1/health/ready` হলো **full production readiness** endpoint। Social verification/realtime-এর মতো production integrations intentionally configure না করলে এটি 503 দেখাতে পারে—Sepolia hosted test-এর জন্য এটাকে failure ধরে নেবেন না।

---

# 7) Workers

Current workers long-running process হিসেবে লেখা:

```bash
npm run worker:indexer
npm run worker:receipts
npm run worker:outbox
```

Vercel web deployment-এর ভিতরে এগুলো 24/7 process হিসেবে চালাবেন না। Test phase-এ Termux/PC-র আলাদা terminals-এ চালানো সবচেয়ে সহজ।

### Minimum test worker setup

Terminal 1:

```bash
npm run worker:indexer
```

Terminal 2:

```bash
npm run worker:receipts
```

`worker:outbox` কেবল realtime webhook configure করলে চালান।

Workers একই hosted Supabase DB ব্যবহার করতে পারে। Long-running worker থেকে Supabase Shared Pooler **session mode / port 5432** ব্যবহার করা যুক্তিযুক্ত। এজন্য worker machine-এ `DATABASE_URL` session-pooler URL দিন; Vercel-এ transaction-pooler URL রাখুন।

---

# 8) বর্তমান সীমাবদ্ধতা

- Social login UI বাদ থাকলেও reward program-এর social-task verification একটি আলাদা backend capability। এই ZIP-এ production social verification provider নেই। তাই social reward verification production-ready নয়।
- Realtime outbox transport configure না করলে polling/fallback behavior থাকবে; outbox worker সম্পূর্ণ realtime push দিতে পারবে না।
- Vercel Hobby personal/non-commercial testing-এর জন্য ব্যবহার করুন; commercial launch-এর আগে plan/limits পুনরায় যাচাই করুন।
- Supabase Free project inactivity/quotas এবং service limits launch-এর আগে dashboard-এ যাচাই করুন।
- এটি Sepolia/test deployment package; mainnet/real-money launch-এর আগে security review, secrets rotation, production RPC, monitoring, backups, worker hosting এবং smart-contract operational controls আলাদা করে করতে হবে।

---

# 9) Fast checklist

```text
[ ] Supabase project created
[ ] Runtime transaction-pooler URL copied
[ ] Migration session/direct URL copied
[ ] npm run db:migrate -> all applied
[ ] rpill-test Storage bucket created
[ ] S3 protocol + credentials enabled
[ ] Vercel env variables added
[ ] Vercel deployed
[ ] /api/v1/health/live works
[ ] /api/v1/health/hosted-test works
[ ] /api/v1/health/ready only expected to pass after full production integrations
[ ] npm run hosted:preflight passes
[ ] indexer worker running from Termux/PC
[ ] receipt worker running from Termux/PC
```


# 10) Official references (verified 2026-08-12)

- Supabase Postgres connections: https://supabase.com/docs/guides/database/connecting-to-postgres
- Supabase S3 authentication: https://supabase.com/docs/guides/storage/s3/authentication
- Supabase S3 compatibility: https://supabase.com/docs/guides/storage/s3/compatibility
- Vercel project configuration: https://vercel.com/docs/project-configuration/vercel-json
- Vercel pricing/limits overview: https://vercel.com/pricing

Service limits can change; re-check these pages before a real production launch.
