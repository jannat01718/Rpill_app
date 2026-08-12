# RPILL UI Code and Runtime Audit Report

Version: 0.18.5  
Audit date: 2026-08-11  
Baseline: Sepolia/Foundry verified v0.18.4

## Scope

The audit covered the complete application source tree (341 TypeScript/TSX files), including 11 pages, 142 UI/feature components, 30 API routes, the shared navigation system, and the following user-facing areas:

- Explore/Market and token cards
- Token workspace and Buy/Sell panel
- Launch/Create Token
- Rewards and fee claims
- Community directory and individual rooms
- Leaderboard
- Activity
- Account/Profile
- Admin panel
- Wallet connection modal, direct injected wallets, and WalletConnect fallback
- Desktop sidebar, mobile drawer, bottom navigation, headers, cards, banners, tabs, forms, small buttons, hover/focus states, loading/empty/error states, and responsive overflow behavior

## Defects found and corrected in the root source

### 1. Server-side API requests assumed port 3000

Impact: Market, Community, Room, Leaderboard, Activity, and Token Workspace could fail when the application ran on another port or behind a production proxy.

Correction: `src/lib/api/rpillApiClient.ts` now resolves the request origin from forwarded/request headers, honors an explicitly configured internal base URL, and uses the runtime `PORT` only as an isolated fallback. No fixed `localhost:3000` remains.

Verification: the production application was started on port 3407 and all page requests reached the correct same-process API routes.

### 2. WalletConnect initialized during server rendering

Impact: repeated server-side connector initialization could accumulate event listeners and produce WalletConnect/EventEmitter warnings.

Correction: `src/features/wallet/config.ts` now creates WalletConnect only in the browser. The injected connector remains available through the normal Wagmi configuration, and WalletConnect remains conditional on `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`.

### 3. Expected backend 503 responses crashed six pages

Impact: when production services were intentionally unconfigured, the API correctly failed closed with `503 integration_not_configured`, but six server-rendered pages converted that expected state into an HTTP 500 page.

Correction: a shared accessible `ServiceUnavailable` component was added and the Market, Community, Room, Leaderboard, Activity, and Token Workspace source components now catch only typed `RpillApiClientError` responses. Unknown programming errors are still rethrown. No mock, seed, cached, or placeholder data is substituted.

Verification: `/market`, `/rooms`, `/rooms/RPILL`, `/leaderboard`, `/activity`, and `/token/RPILL` now return HTTP 200 with the honest unavailable state when integrations are absent. The production server log contains no runtime errors.

## Audit results

| Gate | Result |
| --- | --- |
| Navigation targets | 8/8 pass; unique and backed by pages |
| Main page runtime smoke test | 10/10 destination pages pass; `/` correctly redirects |
| API liveness | Pass |
| TypeScript | Pass |
| Application tests | 2/2 pass |
| Production Webpack build | Pass; 32 routes generated |
| Production dependency audit | 0 vulnerabilities |
| Duplicate source-content scan | No identical TS/TSX source files found |
| Forbidden workaround scan | No `!important`, hard-coded port, TODO/FIXME/HACK, empty hash link, or JavaScript URL found |
| Raw interactive element scan | Raw buttons have explicit `type`; no clickable `div`/`span` found |
| Image accessibility scan | Informative previews have alt text; decorative wallet/brand marks use empty alt within labelled controls |
| Shared form controls | Labels, described-by/error wiring, invalid states, disabled states, focus states, and minimum touch heights present |
| Tabs | ARIA roles/relationships and arrow/Home/End keyboard navigation present |
| Mobile drawer | Dialog semantics, focus trap, Escape close, focus return, and scroll lock present |
| Responsive tables/tabs | Intentional contained horizontal scrolling; no page-level fixed-width overflow found |
| Runtime mock/seed fallback | Not present in the production path |

## Remaining external conditions (not source defects)

- Database/rate limiter, indexer, realtime, storage, oracle, and production authorization services still need deployment credentials and URLs.
- Real MetaMask launch/buy/sell/fee-claim transactions still require the user to approve each Sepolia transaction in the wallet.
- The Webpack build reports one non-blocking warning inside the transitive `viem`/`ox` Tempo module. Compilation completes successfully and no RPILL source file produces a build error.
- A real browser with wallet extensions is still required for the final signed interaction and visual cross-browser/device acceptance pass.

## Conclusion

The audited source is internally consistent and the defects discovered in this pass were corrected at their originating files. No overlay patch, monkey patch, duplicate component, mock-data fallback, or CSS override layer was added. Automated code, build, security, navigation, accessibility-source, and server-rendered route gates pass. Production integrations and wallet-approved transactions remain external activation steps.
