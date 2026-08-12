# RPILL Rebuild Acceptance Tests

These tests are **release gates**, not optional QA suggestions.

## 1. Viewport matrix

Every major route must be tested at:

- 360×800
- 390×844
- 412×915
- 768×1024
- 1024×768
- 1366×768
- 1440×900
- 1600×900
- 1920×1080

Tests must use a real browser runner (Playwright) against the Next.js app over HTTP, not `content://` local-file rendering.

## 2. Global hard failures

A build fails if any tested route/state has:

- document-level horizontal overflow
- clipped primary action
- hidden required tab
- overlapping text/value pairs
- input text hidden behind suffix/prefix
- content covered by bottom navigation
- modal outside viewport
- uncaught console error
- hydration error
- React key warning
- inaccessible button with no name
- page content rendered below an unexplained giant spacer
- typography below 10px for normal UI content
- layout shifting after initial stabilization without a deliberate transition

## 3. Typography gate

Recommended minimums:
- body: 14px desktop/mobile, may use 15–16px where appropriate
- secondary text: 12px minimum
- metadata: 10–11px minimum
- button/control text: 12px minimum
- main page headings use responsive `clamp()` / Tailwind responsive scale

No 7–9px desktop labels simply to make a layout fit.

## 4. App shell tests

### Desktop
- sidebar remains a fixed, predictable width
- page rail aligns across all routes
- ticker/header never cause page width overflow
- content does not jump when routes change
- connected-wallet text truncates cleanly

### Mobile
- sidebar hidden
- mobile drawer opens/closes with focus management
- bottom nav has exactly the five primary items
- active item is visually distinct
- safe-area inset respected
- page bottom padding prevents content from sitting under nav

## 5. Market tests

At every viewport:
- hero remains within page rail
- campaign banner does not overflow
- spotlight metrics do not collide
- platform stats wrap/reflow predictably
- all filters remain usable
- token cards use one canonical component
- no duplicated desktop/mobile token-card implementation

Search/filter/sort tests:
- search by token name
- search by ticker
- search by creator
- filter network
- filter status
- sort cap/volume/progress
- zero-result state

## 6. Ticker stability test

Run Market for at least 30 seconds at 390, 980/1024, 1366 and 1920 widths.

Pass criteria:
- no paint tearing detected in screenshots
- no measurable main-content x/y/width change caused by ticker motion
- ticker pauses/reduces motion under `prefers-reduced-motion`
- no continuously transformed ancestor shared with the main content
- ticker must not require a second stacked sticky layer if header is sticky

## 7. Token Workspace tests

Test tokens with:
- positive change
- negative change
- New
- Live
- Graduating/Migrating
- DEX migrated
- long token name
- 8-character ticker
- long creator/contract address

Required:
- header actions remain visible
- contract/address truncates without damaging copy value
- four primary tabs remain usable
- chart remains inside its container
- four metrics never concatenate label+value visually
- secondary Holders/Curve/Liquidity/About tabs remain usable

## 8. TradePanel — highest-priority test matrix

Test **both Buy and Sell** at 360, 390, 412, 768, 1024, 1366, 1920.

### Amount values
Buy:
- empty
- 0
- 0.1
- 0.5
- 1
- Max
- extremely long decimal
- greater than wallet balance
- greater than remaining curve capacity

Sell:
- empty
- 1
- 10000
- 25%
- 50%
- 75%
- Max
- greater than token balance
- greater than curve-purchased sellable balance

### Wallet states
- disconnected
- connected

### Token states
- open curve
- almost migrated
- DEX migrated

### Mandatory layout assertions
At 360px:
- TradePanel outer width ≤ available content width
- input width shrinks using `min-width:0`
- asset suffix remains visible and non-overlapping
- quick buttons do not overflow
- quote rows keep labels and values separate
- `Minimum receive`, fee and Points rows remain readable
- long numbers wrap/truncate intentionally, never overlay neighboring text
- Advanced Trade Details remains usable
- MEV toggle stays aligned
- primary CTA stays within card

At desktop:
- main token column and TradePanel must never squeeze either column below its declared minimum
- if insufficient width, grid must collapse to one column before content becomes unreadable

## 9. Create Token tests

### Step 1 validation
- missing artwork
- image > 5 MB
- image below 128×128
- invalid image type
- token name under/over range
- ticker under/over range
- invalid ticker characters
- duplicate ticker
- description under 20 chars
- invalid website/X/Telegram URL
- each supported network

### Fair Launch
- creator allocation unavailable/0
- creator fee unavailable/0
- $2 creation fee shown
- allocations total exactly 100%

### Creator Launch
- creator allocation 0, 0.1, 2.0, >2.0
- creator fee 0, 0.8, >0.8
- total fee never >2%
- 20/80 unlock/vesting split correct
- 60-day schedule correct
- optional max-wallet policy

### Step 3
- confirmations required
- disconnected wallet prompts connection
- insufficient ETH handled
- success state contains complete summary

## 10. Rewards tests

Tabs:
- Earn Points
- Airdrop
- ETH Fee Claims
- History
- Rules
- Referral Program context

Community tasks mobile:
- each task content remains left-aligned/readable
- Verify +15 is compact, not full width
- four rows remain distinct

Points:
- $49.99 trade is ineligible
- $50 trade is eligible
- eligible trade = +20 Points
- max 10 eligible trades/day
- each social task = +15 Points
- completed social task cannot credit twice

## 11. Profile tests

Disconnected:
- Connect Wallet state only, no fake portfolio ownership claim

Connected mobile:
- all four tabs visible: Positions / Activity / Created tokens / Vesting
- positions display as cards/readable rows without document horizontal scroll
- copy/send/deposit actions fit

Desktop:
- table may be used
- headers and values align

## 12. Leaderboard tests

Mobile/tablet:
- no page-level horizontal scroll
- participant/rank/score/volume/txns/launches/points all remain readable

Desktop:
- semantic table retained
- search and sort work

## 13. Community tests

- room filters
- search
- unread counts
- open room
- pinned announcement
- reply
- 280-character maximum
- wallet gate on message sending
- Buy/Sell quick action routes to TradePanel correctly

Production adapter test:
- mock CommunityAdapter can be replaced without changing visual components

## 14. Wallet/network tests

- MetaMask/injected connect
- unsupported/missing provider state
- network switching among all three chains
- add-chain fallback where appropriate
- user rejection handled
- mismatch between selected UI network and wallet network handled explicitly
- address truncation is visual only; full address is retained for copy/transactions

## 15. Accessibility gate

- keyboard navigation through all primary controls
- visible focus indicators
- tab roles/`aria-selected` correct
- dialogs trap/restore focus
- close on Escape where appropriate
- icon-only controls have accessible names
- form fields have labels
- errors linked/announced appropriately
- color is not the sole indicator of success/error/state

## 16. Automated test stack

Required:
- TypeScript strict mode
- ESLint clean
- unit tests for domain math (Vitest)
- component tests for critical interactive units
- Playwright E2E/visual snapshots
- production build passes

Recommended commands must all pass before release:
- `npm run lint`
- `npm run typecheck`
- `npm run test`
- `npm run test:e2e`
- `npm run build`

## 17. Regression protocol

Every stage has a baseline screenshot set. When a stage is frozen:
- do not modify its public component contract casually
- any later change runs the complete relevant matrix
- visual-diff changes must be reviewed intentionally
- regression failures block the next stage

Stage progression:
1. architecture/design tokens
2. UI primitives
3. app shell
4. market
5. token workspace
6. TradePanel
7. create token
8. community
9. rewards
10. account
11. activity/leaderboard
12. admin
13. wallet/network adapters
14. full regression
15. production build
