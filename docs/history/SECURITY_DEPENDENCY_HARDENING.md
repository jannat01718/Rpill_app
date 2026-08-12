# Security dependency hardening

This Stage 7 package keeps Next.js at 16.2.12 and avoids `npm audit fix --force`.

Targeted dependency controls added to `package.json`:

- `@walletconnect/ethereum-provider` pinned to `2.23.10`.
- `@base-org/account` pinned to `2.5.7` to prevent npm from deduping the incompatible 2.4.x release observed in the prior install.
- `axios` overridden to `1.18.0` for the 2026 Axios security fixes.
- `@hono/node-server` overridden to `2.0.12` (patched 2.x line).
- `postcss` overridden to `8.5.23`, beyond the affected <=8.5.22 range seen in the audit report.
- `sharp` overridden to `0.35.3`, beyond the affected <0.35.0 range.
- Existing `@wagmi/core` 3.6.4 override preserved.

No `node_modules`, `.next`, or generated npm lockfile is bundled. Install dependencies fresh so npm resolves the hardened graph. Run:

    npm install
    npm run security:tree
    npm run security:audit
    npm run typecheck
    npm run build:webpack

If npm reports a peer-dependency resolution error on Termux, retry only the install with `npm install --legacy-peer-deps`; do not use `npm audit fix --force`.

Important: an audit count of zero cannot be guaranteed without resolving the registry dependency graph at install time. The package intentionally avoids forcing a Next.js preview/major-range upgrade merely to satisfy npm audit remediation suggestions.
