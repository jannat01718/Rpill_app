# RPILL Verified Feature Specification

**Purpose:** Product/feature specification extracted from the current legacy `Rpill.html` for a clean production rebuild. This document describes *what the product does*, not how the legacy HTML/CSS/JS should be implemented.

**Legacy source SHA-256:** `cbfb12dfab3ee21e3b6e8f4279264306883d6ca5b38fd11cedb3b2529e6dd612`  
**Legacy source size:** 633,751 bytes  
**Logical lines read:** 4,616  
**Legacy structure:** 1 `<style>` block, 4 `<script>` blocks, 182 named functions.

> The legacy file is a reverse-engineering source only. Its DOM hierarchy, CSS, media queries, `!important` cascade, monolithic render functions, local-storage implementation, and broken responsive geometry are **not** part of this specification.

---

## 1. Product identity

- Product name: **Rpill**
- Product category: EVM token launchpad / bonding-curve trading / community / rewards dashboard prototype.
- Primary visual language in the legacy source:
  - near-black / dark green background
  - bright lime primary accent (`#b8ff3d`)
  - stronger lime (`#8fd31c`)
  - gold secondary (`#f0b90b`)
  - off-white primary text (`#f4f6ef`)
  - subdued green-gray secondary text
  - compact rounded panels and controls
- Brand must consistently say **Rpill / RPILL**. Do not introduce LCORE, LaunchCore, LC-14, or other previous names.

### User-confirmed visual corrections that supersede broken legacy rendering

- The current legacy **Buy/Sell TradePanel responsive layout is broken** and must be rebuilt from requirements, not copied.
- Large-desktop typography must remain clear and readable; do not reproduce extremely small legacy text.
- Mobile Rewards Community Task verification buttons must be compact, not full-width bars.
- Create Token uses a **plus** icon, not a rocket.
- Footer must not sit hundreds of pixels below the main content.
- Profile mobile tabs must expose all four sections.
- Mobile/compact Positions and Leaderboard layouts must avoid forced horizontal scrolling.
- Ticker implementation must be reimplemented safely rather than copying the legacy compositor-sensitive approach.

---

## 2. Route map

The legacy product exposes these logical routes:

| Route | Breadcrumb group | Page title / purpose |
|---|---|---|
| `/market` (legacy `explore`) | Launchpad | Explore market |
| `/token/[symbol]` | Token | Token workspace |
| `/launch` (legacy `create`) | Launchpad | Create token |
| `/rooms` (legacy `community`) | Community | Live token rooms |
| `/rewards` | Growth | Rewards hub |
| `/leaderboard` | Community | Leaderboard |
| `/activity` | Network | Live activity |
| `/account` (legacy `profile`) | Account | Profile & portfolio |
| `/admin` | Operations | Admin workspace |

The new app may use clearer production URLs above, but feature parity with the legacy route set must be preserved.

---

## 3. Global application shell

### 3.1 Desktop shell

- Left sidebar with Rpill brand/logo.
- Workspace navigation:
  - Explore / Market
  - Create Token / Launch
  - Community / Rooms
  - Rewards
  - Leaderboard
  - Activity
- Account navigation:
  - Profile / Account
- Operations:
  - Admin Panel, visible only to an authorized admin context.
- Compact Connect Wallet action in the sidebar.

### 3.2 Header

- Breadcrumb group + current page title.
- Search/command action.
- Network selector.
- Notifications/unread indicator.
- Connect wallet / connected wallet control.

### 3.3 Mobile shell

- Compact header with menu, search, notification, wallet controls.
- Bottom navigation:
  - Market
  - Launch
  - Rooms
  - Rewards
  - Account
- Mobile drawer for the complete navigation set.
- Fixed bottom nav must include safe-area padding and content must never be covered by it.

### 3.4 Market ticker

- Displays compact token/ticker quotes and changes.
- Should continuously move only if motion is allowed.
- Must respect `prefers-reduced-motion`.
- New implementation must avoid large transformed/sticky compositing combinations that caused intermittent Android Desktop-Site paint corruption in the legacy prototype.

### 3.5 Footer

Legacy/product intent includes:
- X
- Telegram
- Docs
- disclaimer copy

User-confirmed visual intent:
- no large arrow control beneath the footer
- no heavy visible footer card border
- modest separation from main content, not a huge empty gap
- bottom navigation must not obscure the footer on mobile

---

## 4. Supported networks

Centralize network metadata in one typed module. The legacy source defines:

### Sepolia Testnet
- key: `sepolia`
- chain ID: `11155111`
- hex chain ID: `0xaa36a7`
- chain name: `Sepolia`
- native currency: Sepolia Ether / ETH / 18 decimals
- RPC: `https://ethereum-sepolia-rpc.publicnode.com`
- explorer: `https://sepolia.etherscan.io`

### Robinhood Mainnet
- key: `robinhood`
- chain ID: `4663`
- hex chain ID: `0x1237`
- chain name: `Robinhood Chain`
- native currency: Ether / ETH / 18 decimals
- RPC: `https://rpc.mainnet.chain.robinhood.com`
- explorer: `https://robinhoodchain.blockscout.com`

### Base Mainnet
- key: `base`
- chain ID: `8453`
- hex chain ID: `0x2105`
- chain name: `Base Mainnet`
- native currency: Ether / ETH / 18 decimals
- RPC: `https://mainnet.base.org`
- explorer: `https://basescan.org`

Network switching in the legacy prototype uses injected-EVM behavior (`wallet_switchEthereumChain` with add-chain fallback). The production rebuild should implement the same product behavior through a typed Web3 client rather than duplicating low-level calls across components.

---

## 5. Wallet flow

Legacy wallet options include:
- MetaMask
- WalletConnect
- Coinbase Wallet
- Rabby
- a prototype-only Admin QA Wallet

Product behavior:
- Open custom wallet chooser.
- Connect injected wallets with real user approval where available.
- Show connected provider and shortened wallet address.
- Allow disconnect.
- Network selector must remain synchronized with the active wallet/network.
- Protected Admin route must not be available to normal users.

### Production constraint

The legacy source explicitly uses demo/fallback wallet addresses and prototype behavior. The rebuild must **not** present those as production security. Do not invent wallet-provider credentials, WalletConnect project IDs, contract addresses, or backend authentication. Provide environment/config interfaces for values that are not supplied.

---

## 6. Market / Explore

### Hero/header
- Kicker: live market.
- Main message: discover launches before migration.
- Supporting description.

### Campaign announcement
- Rpill ecosystem campaign banner.
- Dismiss action.
- CTA to Rewards.
- decorative AI / BNB / RP coins.

### Main hero actions
- Create token.
- Explore market.

### Market Spotlight
Show one highlighted token with:
- name
- ticker
- chain
- creator wallet
- 24h change
- chart/sparkline
- market cap
- 24h volume
- holders
- bonding-curve progress
- CTA to token workspace

### Platform stats
- 24h volume
- tokens launched
- active traders
- DEX migrations

### Live Launches controls
Tabs:
- Trending
- New
- Near migration
- Verified

Filters:
- token/ticker/creator search
- network
- status
- sort by Trending / Market cap / Volume / Curve progress

### Token grid/card
Each token card must expose important decision information without opening the token:
- visual / avatar
- token name/ticker
- chain
- tags
- status
- creator
- market cap / price or relevant summary
- 24h change
- bonding-curve progress
- token workspace link

Seed token shape in the legacy source:
`name, symbol, emoji, chain, creator, price, change, cap, volume, holders, progress, status, tags`.

---

## 7. Token Workspace

### 7.1 Token header

- Back to Market.
- Token visual/avatar.
- Token name and ticker.
- Chain.
- creator/contract summary.
- status.
- copy address.
- watch/unwatch.
- share.

### 7.2 Market overview card

- Market price.
- 24h change.
- Chain / bonding-curve label.
- Token detail tabs:
  - Overview
  - Chart
  - Chat
  - Trades

### 7.3 Overview content

- market chart
- Market cap
- 24h volume
- Holders
- Curve progress
- For session-created tokens, immutable launch configuration summary.

### 7.4 Secondary token-tool tabs

Legacy product supports:
- Holders
- Curve
- Liquidity
- About

#### Holders
- reported holders
- max-wallet policy
- curve inventory sold

#### Curve
- virtual-reserve constant-product `x × y = k`
- curve inventory
- current price
- current net ETH reserve
- net ETH graduation target
- oracle snapshot
- migration trigger

#### Liquidity
- DEX liquidity token reserve
- net curve ETH
- migration readiness/status
- TOKEN/WETH opening liquidity after graduation
- reserve reconciliation
- liquidity lock status

#### About
- project description
- launch mode
- network
- status
- total supply
- bonding-curve allocation
- DEX liquidity allocation
- graduation target
- snapshot FDV
- DEX pair
- token contract + copy
- creator wallet
- website / X / Telegram when provided
- creator vesting summary when applicable
- disclosure that prototype metadata is not equivalent to contract/indexer verification

---

## 8. Buy / Sell TradePanel — REBUILD FROM REQUIREMENTS

**Do not copy the legacy responsive CSS or current broken geometry.** Preserve only the information and product flow.

### States
- Buy
- Sell
- wallet disconnected
- wallet connected
- bonding curve open
- token migrated to DEX
- valid amount
- invalid/zero amount
- amount exceeds curve inventory
- sell amount exceeds wallet curve balance
- daily Points cap reached
- trade eligible/ineligible for Points

### Buy/Sell controls

- Buy/Sell segmented tabs.
- Amount label:
  - Buy: `You pay`
  - Sell: `You sell`
- Balance display.
- Amount input.
- non-shrinking asset suffix (`ETH` or token ticker).
- Quick amounts:
  - Buy: 0.1 / 0.5 / 1 / Max
  - Sell: 25% / 50% / 75% / Max

### Quote summary
- Estimated receive.
- Minimum receive using **1% tolerance** in current source.
- Total trading fee.
- Price impact.
- Points eligibility.

### Advanced trade details
- Gross trade value.
- Platform fee amount and rate.
- Creator fee amount and rate.
- Fee destination / routing detail.
- Curve route.
- Curve inventory / sell-balance limit note.

### Other controls
- MEV protection toggle.
- Primary action:
  - Connect wallet when disconnected.
  - Review buy/sell when connected.
- For DEX-migrated tokens, bonding-curve trading is closed; production DEX-router behavior is not specified by the source and must not be invented.

### Mandatory responsive behavior

At 360px and above:
- no horizontal page overflow
- amount input and asset suffix never overlap
- quote labels and values never collide
- long numeric values stay inside their row
- four quick buttons fit cleanly or use an intentionally designed alternative without horizontal overflow
- Buy/Sell tabs remain full-width within the card
- TradePanel is a normal one-column block below token details on mobile/tablet

At desktop:
- token content + trade panel may use a two-column layout
- TradePanel may be sticky only if it can be proven stable and does not create nested compositor problems
- minimum practical TradePanel width must be defined by the grid, never squeezed below its component contract

---

## 9. Trading and bonding-curve domain rules

The source implements a browser simulation. Preserve these rules as pure, independently tested TypeScript domain functions until real contracts are supplied.

### Token factory constants

- total supply: **1,000,000,000**
- decimals: **18**
- raise asset: **ETH**
- DEX quote asset: **WETH**
- curve model: **virtual-reserve constant product (`x × y = k`)**
- fixed platform trading fee: **1.20%**
- max total trading fee: **2.00%**
- Fair Launch creation fee: **$2 + gas**
- Creator Launch creation fee: **$5 + gas**
- max creator allocation: **2%**
- Fair Launch public curve allocation: **85.9375%**
- DEX liquidity reserve: **14.0625%**
- separate community reserve: **0%**
- creator allocation immediate unlock: **20% of creator allocation**
- creator allocation linear vest: **80% of creator allocation**
- vesting duration: **60 days**
- max creator trading fee: **0.80%**
- max-wallet rule: **1%** for **24h** when enabled
- prototype ETH/USD launch snapshot: **$1,875**
- net graduation target: **3 ETH**
- initial curve market-cap calibration: approximately **$1,071.07438**
- migration FDV snapshot: **$40,000**
- LP protection duration: **365 days**

### Platform fee routing

Of the fixed 1.20% platform fee:
- 75% → Protocol Treasury
- 20% → Referral & Influencer
- 5% → Community Campaign

If no valid referrer exists, the unassigned referral share is redirected to Community Campaign in the legacy simulation.

Creator-selected trading fee is separate and routes to Creator Earnings.

### Curve behavior

The source calibrates virtual token/ETH reserves so that:
- public curve inventory is sold through a constant-product model
- fees are kept outside the curve reserve
- completion reaches the defined final price / migration FDV calibration
- net curve ETH is paired with the reserved liquidity tokens
- completed curve transitions to `DEX` state
- migration pair is `TOKEN/WETH`
- curve trading closes after DEX migration

All math must be implemented outside React components and unit tested.

---

## 10. Create Token / Launch wizard

### Launch modes

#### Fair Launch
- $2 creation fee + gas.
- no creator free allocation.
- no creator trading fee.
- public curve + fixed DEX liquidity allocation.

#### Creator Launch
- $5 creation fee + gas.
- creator allocation 0–2%.
- creator fee 0–0.8%.
- total fee must never exceed 2%.
- creator allocation reduces public curve inventory, not the fixed DEX liquidity reserve.
- 20% of creator allocation immediately available.
- 80% of creator allocation vests linearly over 60 days.

### Step 1 — Token details

Fields/constraints from source:
- artwork required
  - PNG/JPG/WebP
  - max 5 MB
  - minimum 128×128
- Token name: 2–32 characters
- Ticker: 2–8 uppercase letters/numbers
- Description: 20–500 characters for validation (UI counter max 500)
- Network: Sepolia / Robinhood / Base
- Raise asset: fixed ETH
- Website optional, valid HTTP(S)
- X link optional, valid HTTP(S)
- Telegram optional, valid HTTP(S)
- duplicate ticker must be rejected within the current dataset/session

### Step 2 — Launch configuration

- launch mode remains visible
- fixed token standard summary
- Fair/Creator-specific settings
- optional creator initial purchase
- initial purchase must remain inside available curve inventory
- Creator Launch may optionally enable first-day max-wallet protection
- transparent fee summary

### Step 3 — Review

- review all token details and economic parameters
- require confirmation that supply cannot be increased
- require confirmation that launch configuration is immutable
- validate creation + gas + initial-purchase wallet cost
- if wallet is disconnected, Connect Wallet replaces/blocks final creation

### Success

- clear success state
- contract/reference identifier
- supply/economics summary
- creator allocation/vesting summary
- total trading fee
- creation fee
- View Token
- Copy Contract
- Create Another

### Production limitation

Legacy deployment is session simulation. Do not invent a real factory contract or transaction ABI. Implement a typed `TokenFactoryAdapter` interface and provide a mock adapter until deployed contract details are supplied.

---

## 11. Community / Rooms

### Community overview

- Live rooms count.
- Online count.
- Verified trade count.
- Unread count.
- Search by token/ticker/creator.
- filters:
  - Trending
  - Following
  - New launches
  - My tokens
- room cards.
- live pulse sidebar/section.

### Room card
- token identity
- chain
- unread badge
- online count
- 24h change
- curve progress
- latest message preview

### Token chat
- room header
- member/online count
- pinned creator announcement
- message stream
- reply state
- message composer
- character limit: 280
- quick actions: Buy, Sell, Share position
- creator Announcement action when applicable
- connect-wallet gate for sending
- verified-trade system messages
- moderation/report concepts

### Production limitation

Legacy chat is local browser state. Production requires a messaging backend/realtime service, identity/moderation model, rate limits, persistence and authorization. Create interfaces and mocks; do not fake a production backend.

---

## 12. Rewards

Main title: Points, airdrop & fee claims.

### Header actions
- Refresh
- ETH fee claims
- Referral program

### Main reward tabs
- Earn Points
- Airdrop
- ETH Fee Claims
- History
- Rules

### Dashboard
- user/wallet identity
- network
- Season 1 phase
- season Points balance
- estimated RPILL airdrop
- selectable chart range
- Season Points
- Trading Points
- Social Points
- Eligible trades today

### Points rules

- Season: `season-1` / Season 1
- airdrop asset: **RPILL**
- pool: **10,000,000 RPILL**
- season start: 2026-08-01 UTC
- season end/snapshot: 2026-11-30 23:59:59 UTC
- claim opens: 2026-12-07 UTC
- minimum eligible trade value: **$50**
- eligible trade reward: **20 Points**
- social task reward: **15 Points**
- max eligible trades/day: **10**

### Community tasks
- Follow Rpill on X
- Publish the season campaign post
- Repost the season campaign
- Join the Rpill Telegram

User-confirmed mobile requirement:
- Verify button remains compact like desktop and must not become a full-width bar under each task.

### Fee claim types
- Referral Commission
- Creator Earnings
- Campaign Rewards

### Vaults
- Protocol Treasury Vault — ETH
- Referral & Influencer Vault — ETH
- Community Campaign Vault — ETH
- Creator Earnings Vault — ETH
- Launch Operations Vault — USDC

### Referral program
- wallet-linked invite URL/code
- referral wallet count
- referral volume
- claimable referral commission
- source-vault backing
- recent earnings

### Production limitation

The source explicitly says social verification is simulated and production needs unique verified X/Telegram accounts. Airdrop/referral/claim settlement is also prototype state. Implement typed adapters for external verification/backend/contract settlement; never label mocked verification as real.

---

## 13. Leaderboard

- title and description
- Refresh Rankings
- summary:
  - participants
  - combined volume
  - launches
  - reward Points
- Search participant/wallet
- Sort:
  - Overall score
  - Trading volume
  - Launches
  - Points
- columns on desktop:
  - rank
  - participant
  - score
  - volume
  - transactions
  - launches
  - points

Responsive requirement:
- desktop may use semantic table
- compact/tablet/mobile should convert to cards or another readable representation rather than require page-level horizontal scrolling

---

## 14. Activity

- Live activity title/description.
- Pause / resume feed.
- summary:
  - feed status
  - visible events
  - buys/launches
  - rewards
- search event/wallet/token.
- filter:
  - All
  - Buys
  - Sells
  - Launches
  - Rewards
- streaming event list.
- verified-on-chain visual status in product concept.

Production requirement: do not claim events are verified on-chain unless they are sourced from an actual chain/indexer adapter.

---

## 15. Account / Profile

### Hero
- connected identity
- profile photo/avatar edit
- wallet address/details
- network
- joined date
- Portfolio value
- Assets
- Created tokens

### Actions
- Copy address
- Send
- Deposit

### Tabs
All four must be accessible on mobile:
- Positions
- Activity
- Created tokens
- Vesting

### Positions
Desktop:
- Token
- Amount
- Value
- 24h
- Portfolio
- Action

Mobile:
- render as readable cards/rows; no mandatory horizontal scroll.

### Activity
- recent activity rows.

### Created tokens
- token cards for tokens created by active wallet.

### Vesting
- creator vesting schedules
- total allocation
- launch unlock
- still in vault
- available now
- vesting progress
- end date/duration
- release vested tokens action

### Send / Deposit
Legacy source simulates balances in browser. New frontend should keep UI flow but use a typed asset/balance/transaction adapter. Do not imply real transfer until integrated.

---

## 16. Admin

Legacy Admin sections:
- Dashboard
- Launch requests
- Token management
- Users & creators
- Finance & treasury
- Points & airdrop
- Community moderation
- Transactions
- Security & risk
- System health
- Team & permissions
- Audit logs

The source includes:
- launch review data
- risk/status filtering
- platform KPIs
- fee routing/vault visibility
- service health
- export JSON/CSV
- emergency controls
- moderation/report handling
- team/permission concepts
- audit history

### Production security requirement

Client-side wallet allow-listing is not sufficient production authorization. Rebuild the UI behind an `AdminAuthorizationAdapter`; actual production authorization must be backed by a trusted server/contract policy supplied later.

---

## 17. Seed/demo data model

Legacy seed entity shapes:

### Token
`name, symbol, emoji, chain, creator, price, change, cap, volume, holders, progress, status, tags`

### LaunchRequest
`id, token, symbol, creator, chain, risk, status, time`

### LeaderboardParticipant
`name, wallet, score, volume, txns, created, rewards`

### Activity
`type, title, detail, value, time`

The production TypeScript rebuild should define explicit domain types and keep fixtures in `/data` or mock adapters, not inline inside JSX components.

---

## 18. Prototype-vs-production boundary

The current file contains many explicit `prototype`, `simulated`, `demo`, `seeded` and `mock` behaviors. The rebuild must retain product flows while being truthful about integration state.

Do not silently invent:
- token factory contract
- DEX router
- bonding-curve smart contract
- backend API
- indexer
- WebSocket feed
- price oracle
- X verification API
- Telegram verification bot/API
- referral settlement backend
- airdrop contract
- claim contract
- admin auth backend
- WalletConnect project ID

Instead use typed interfaces/adapters with a development mock implementation. Swapping mock→live must not require rewriting components.

---

## 19. Data/state boundaries for the rebuild

Recommended domain separation:

- `features/market`
- `features/token`
- `features/trading`
- `features/launch`
- `features/community`
- `features/rewards`
- `features/account`
- `features/admin`
- `features/wallet`

Pure domain modules:
- `domain/bondingCurve.ts`
- `domain/tradingFees.ts`
- `domain/rewards.ts`
- `domain/vesting.ts`
- `domain/launchValidation.ts`

Adapters/interfaces:
- `WalletAdapter`
- `ChainAdapter`
- `MarketDataAdapter`
- `TradeExecutionAdapter`
- `TokenFactoryAdapter`
- `CommunityAdapter`
- `RewardsVerificationAdapter`
- `ClaimsAdapter`
- `IndexerAdapter`
- `AdminAuthorizationAdapter`

React components must not contain the bonding-curve math or fee-routing algorithms.

---

## 20. Final product truth hierarchy

When references conflict, use this order:

1. Explicit latest user requirement.
2. `RPILL_VERIFIED_FEATURE_SPEC.md`.
3. Approved screenshots/component references.
4. Source-derived feature/business behavior from `Rpill.html`.
5. Legacy visual implementation only as a loose aesthetic clue.

Never use broken current screenshots, legacy CSS or legacy media-query behavior as the source of responsive truth.
