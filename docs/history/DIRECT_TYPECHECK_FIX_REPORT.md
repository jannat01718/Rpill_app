# Direct TypeScript Fix Report

Four TypeScript errors reported by the Termux production preflight were fixed directly in source:

1. `src/components/ui/Input.tsx`
   - Removed the collision between React's native `prefix?: string` input attribute and the component's `prefix?: ReactNode` API by extending `Omit<InputHTMLAttributes<HTMLInputElement>, "prefix">`.

2. `src/features/market/components/TokenCard.tsx`
   - Replaced the nonexistent `SupportedNetwork.shortName` access with the existing `SupportedNetwork.name` field for the network badge initial.

3. `src/server/runtime/backend.ts`
   - Completed the fail-closed `CommunityService` fallback with `listPulse`, `getVerifiedTrades24h`, `markRoomRead`, and `reportMessage` so it satisfies the current service contract.

4. `src/server/storage/S3CompatibleObjectStorage.ts`
   - Reworked the HMAC helper with typed overloads and explicit digest branching, eliminating the invalid `undefined` encoding argument while preserving binary signing keys and hexadecimal signatures.

No CSS patch, override layer, or HTML-derived code was introduced.

## Verification limitation
A real `npm install` / `npm run typecheck` cannot be executed in the artifact environment because its npm traffic is forcibly redirected to an internal package mirror that returns 404 for `@tailwindcss/postcss@4.3.3`, even though the project `.npmrc` specifies the public npm registry. The corrected source should therefore be verified in Termux with `npm run typecheck` after extraction.
