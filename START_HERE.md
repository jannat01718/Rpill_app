# Rpill Production Clean

This package is the fresh production-clean build derived from Stage 7.1.

1. `npm install`
2. `npm audit`
3. `npm run typecheck`
4. `npm run build -- --webpack`
5. `npm run dev`

For the bundled Sepolia experiment, run `npm run experiment:preflight` after starting PostgreSQL and applying migrations. It checks only the services required by this experimental package; `npm run release:preflight` remains the stricter future-production gate.

Open `http://localhost:3000`.

Copy `.env.production.example` into the deployment platform and replace every placeholder. Do not commit real secrets. The contract execution and chain projector modules are included under `integrations/` and copied into the production Docker image.

For the bundled local/Sepolia experiment, `.env.local` and `contracts/.env.sepolia` are already included with non-secret test configuration. Read `MASTER_HANDOFF_BN.md` before continuing in a new conversation or machine.

After PostgreSQL starts, run `npm run db:migrate`, then run the indexer, receipt and outbox workers in separate long-running processes.

See `FRESH_PRODUCTION_AUDIT.md` for the cleanup report.
