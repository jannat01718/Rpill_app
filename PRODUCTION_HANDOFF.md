# Rpill production working-base handoff

## What this package is

This is the merged working base for the next production stage. It combines the latest edited application/UI state with the Stage 6 smart-contract audit/progress evidence.

## Source authority

- Latest edited application is authoritative for `src/`, configuration, UI, community, rewards and account changes.
- Stage 6 is authoritative for the nine Stage 6 audit/progress reports added at project root.
- `contracts/` was not replaced because both packages contain the same contract files byte-for-byte.

## Important production status

The Stage 6 report explicitly describes the package as an implementation package requiring live Sepolia/Foundry execution before PASS and does not claim mainnet readiness. Therefore this merged package is a **production working base**, not a claim of mainnet readiness.

Before production activation: verify the recovered Sepolia deployment, complete the live Sepolia E2E migration check, resolve the pre-initialized-pool DoS decision called out by Stage 6, configure production environment secrets/endpoints, run database migrations/workers, and execute the release checklist.

## Key handoff files

- `docs/audit/STAGE6_AUDIT_INDEX.md`
- `SMART_CONTRACT_STAGE6_REPORT.md`
- `contracts/STAGE6_DEX_MIGRATION_README.md`
- `contracts/THREAT_MODEL_STAGE4.md`
- `docs/deployment/RELEASE_CHECKLIST.md`
- `docs/deployment/SEPOLIA_ADDRESS_RECOVERY.md`
- `contracts/deployments/sepolia-recovered-candidates.json`
