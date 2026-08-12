# Rpill Fresh Start

This release forces the public npm registry and fails with explicit error codes before installation if the registry/network cannot resolve required packages.

## Requirements
- Node.js >= 20.9.0
- npm >= 10
- Internet access to https://registry.npmjs.org/

## One-command dependency setup
```bash
npm run install:fresh
```

The command:
1. verifies required packages on the public npm registry;
2. deletes stale `node_modules` and `.next`;
3. installs dependencies from the public npm registry;
4. creates/updates `package-lock.json`;
5. runs TypeScript typecheck.

## Production verification
Fill `.env.production` first, then:
```bash
npm run build:webpack
npm run release:preflight
```

## Android / Termux UI preview
```bash
WATCHPACK_POLLING=true npm run dev:webpack
```

Note: Wagmi 3.x exposes Tempo support through `@wagmi/core`, whose optional peer dependency is the `accounts` package. This release explicitly includes compatible `accounts@~0.14.0` so Webpack does not fail with `Can't resolve 'accounts'` merely because that optional peer was absent.
