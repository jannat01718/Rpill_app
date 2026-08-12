# Production Build Correction

This release applies direct source-level corrections for the Termux/Webpack production build blockers observed after dependency installation.

## Changes

- Persisted `overrides.@wagmi/core = 3.6.4` in `package.json`.
- Changed the injected-wallet connector import from the `wagmi/connectors` barrel to `@wagmi/core`, avoiding Webpack traversal of unused Safe and WalletConnect connector modules.
- Marked live server-data routes as request-time dynamic:
  - `/market`
  - `/activity`
  - `/leaderboard`
  - `/rooms`
  - `/rooms/[symbol]`
  - `/token/[symbol]`
- Kept production API base validation at request time and improved malformed/non-JSON API diagnostics.
- Changed `release:verify` to use the explicit Webpack production build command for deterministic verification across Linux and Android/Termux.

## Expected verification sequence

```bash
npm run install:fresh
npm ls wagmi @wagmi/core viem accounts
npm run typecheck
npm run build:webpack
```

The dynamic routes no longer execute their production HTTP adapters during static build prerendering. Runtime production still requires the real API base URLs and the remaining production environment variables checked by `npm run release:preflight`.
