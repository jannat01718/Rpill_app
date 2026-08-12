# Rpill Production Release

## 1. Runtime requirements
- Linux production host recommended
- Node.js >= 20.9.0
- npm >= 10
- PostgreSQL configured
- Required RPC/contract/storage/social integrations configured

## 2. Fresh dependency setup
```bash
npm run install:fresh
```
Do not deploy if this command fails. Its error code distinguishes Node-version, package-registry/network, installation, and typecheck failures.

## 3. Environment
Copy `.env.production.example` to `.env.production` and replace every placeholder.
Never commit real secrets.

## 4. Database
```bash
npm run db:status
npm run db:migrate
```

## 5. Production verification
```bash
npm run build:webpack
npm run release:preflight
```
Only start production after both succeed.

## 6. Start
```bash
npm run start
```

## Termux preview only
```bash
WATCHPACK_POLLING=true npm run dev:webpack
```
Production deployment should use a supported Linux environment.
