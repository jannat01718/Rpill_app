# RPILL Component Rebuild Matrix

This matrix classifies the legacy product by **intent**, not by code reuse.

**Statuses**
- **KEEP INTENT** — preserve feature/hierarchy; implement from scratch.
- **MODIFY** — preserve concept but apply confirmed corrections.
- **REBUILD** — current implementation/geometry is unsafe or broken; use requirements only.
- **MOCK ADAPTER** — UI/flow may be built now, but real backend/contract integration is unspecified.
- **REMOVE / DO NOT PORT** — legacy implementation detail must not enter the new codebase.

| Area | Status | What to preserve | What must not be copied |
|---|---|---|---|
| Rpill branding | KEEP INTENT | Rpill name, pill logo, dark lime/gold visual language | old names or legacy namespace |
| Design tokens | MODIFY | lime/gold/dark palette, compact radii | legacy duplicated variables and cascade aliases |
| Desktop sidebar | KEEP INTENT | navigation hierarchy, compact wallet action | legacy CSS geometry |
| Header | KEEP INTENT | breadcrumb, search, network, notification, wallet | legacy sticky/compositor layering |
| Mobile drawer | KEEP INTENT | full navigation access | old DOM/CSS |
| Bottom nav | KEEP INTENT | Market/Launch/Rooms/Rewards/Account | duplicated mobile markup or paint layers |
| Market ticker | REBUILD | continuously updating token quotes | old animation/compositor implementation |
| Footer | MODIFY | X/Telegram/Docs + disclaimer | huge vertical gap, arrow button, heavy card border |
| Market hero | KEEP INTENT | title, campaign, CTAs | monolithic template string |
| Campaign banner | KEEP INTENT | dismissible Rpill campaign concept | old geometry |
| Market spotlight | KEEP INTENT | key token metrics + chart + curve | old inline layout dependencies |
| Market platform stats | KEEP INTENT | volume/tokens/traders/migrations | legacy grid rules |
| Market filters | KEEP INTENT | search/network/status/sort | overflow hacks |
| Token card | KEEP INTENT | identity, status, tags, metrics, progress | duplicated/legacy card CSS |
| Token page header | KEEP INTENT | token identity, chain, copy, watch, share | current layout CSS |
| Token overview | REBUILD LAYOUT | price/change/chart/4 metrics | current cramped metric geometry |
| Token detail tabs | KEEP INTENT | Overview/Chart/Chat/Trades | legacy breakpoint overrides |
| Token tool tabs | KEEP INTENT | Holders/Curve/Liquidity/About | legacy breakpoint overrides |
| Market chart | REBUILD | chart concept and provider abstraction | illustrative SVG as “live” production data |
| Buy/Sell TradePanel | **REBUILD** | full product flow and fields | **all current responsive geometry/CSS** |
| Trade quote math | KEEP INTENT | current simulated formulas as pure domain reference | embedding math in UI |
| Bonding curve math | KEEP INTENT | virtual-reserve x*y=k model | component-local calculations |
| DEX execution | MOCK ADAPTER | migrated-state UX | invented router/contract integration |
| Create Token wizard | KEEP INTENT | 3-step flow and validation | giant template strings |
| Fair Launch config | KEEP INTENT | $2+gas, 0 creator allocation/fee | old markup |
| Creator Launch config | KEEP INTENT | max 2% allocation, max .8% creator fee, vesting | old markup |
| Artwork uploader | KEEP INTENT | type/size/dimension constraints | FileReader code tied to monolith |
| Create success | KEEP INTENT | deployment summary + CTAs | fake production contract claims |
| Community overview | KEEP INTENT | KPIs, search, filters, room cards, pulse | local-state implementation |
| Token chat | MOCK ADAPTER | pinned message, replies, composer, quick trade actions | local-only persistence presented as production |
| Rewards dashboard | KEEP INTENT | Points/airdrop/claims summary | old layout overrides |
| Community task row | MODIFY | task + verification | mobile full-width Verify button |
| Airdrop | MOCK ADAPTER | product flow/estimate | invented settlement contract |
| ETH fee claims | MOCK ADAPTER | creator/referral/campaign claim UI | fake on-chain claims |
| Referral program | MOCK ADAPTER | link/code/stats/claimable UI | local-only settlement as production |
| Leaderboard | MODIFY | search/sort/metrics/ranking | mobile horizontal table requirement |
| Activity | KEEP INTENT | filters, pause/resume, event stream | claims of “verified” without indexer |
| Profile hero | KEEP INTENT | identity/address/stats/actions | legacy geometry |
| Profile tabs | MODIFY | Positions/Activity/Created/Vesting | hidden fourth tab on mobile |
| Positions | MODIFY | same data fields | forced mobile horizontal table |
| Vesting | KEEP INTENT | progress/releasable/end date | local simulation as live contract state |
| Deposit/Send | MOCK ADAPTER | form UX | fake balance mutation as real transfer |
| Admin shell | KEEP INTENT | 12 operational sections | client-only security model |
| Admin authorization | MOCK ADAPTER | wallet-based access concept | hardcoded client allowlist as production auth |
| Theme controls | MODIFY | preserve canonical dark product theme; optional appearance control only where approved | legacy side-menu day/night toggle |
| `localStorage` app state | REMOVE / DO NOT PORT | optional dev persistence concept | legacy schema as business truth |
| Legacy HTML route renderer | REMOVE / DO NOT PORT | nothing | `innerHTML` page factories |
| Legacy CSS block | REMOVE / DO NOT PORT | visual clues only | every selector/rule/media query |
| Legacy `!important` cascade | REMOVE / DO NOT PORT | nothing | all cascade workarounds |
| Arbitrary breakpoint collection | REMOVE / DO NOT PORT | nothing | dozens of one-off breakpoints |
| Embedded base64 wallet/logo assets | REMOVE / DO NOT PORT | approved logos | data-URI payloads in code |

## Component boundaries required in new app

### `components/layout`
- `AppShell`
- `DesktopSidebar`
- `AppHeader`
- `MobileDrawer`
- `BottomNav`
- `MarketTicker`
- `AppFooter`
- `PageContainer`
- `PageHeader`

### `components/ui`
- `Button`
- `IconButton`
- `Card`
- `Input`
- `Textarea`
- `Select`
- `Tabs`
- `Badge`
- `Progress`
- `Modal`
- `Toast`
- `EmptyState`
- `Metric`
- `SearchField`
- `Switch`

### `features/market`
- `MarketHero`
- `CampaignBanner`
- `MarketSpotlight`
- `PlatformStats`
- `MarketFilters`
- `TokenGrid`
- `TokenCard`

### `features/token`
- `TokenHeader`
- `TokenMarketOverview`
- `TokenWorkspaceTabs`
- `TokenOverview`
- `TokenAbout`
- `TokenHolders`
- `TokenCurve`
- `TokenLiquidity`
- `MarketChart`

### `features/trading`
- `TradePanel`
- `TradeSideTabs`
- `TradeAmountField`
- `QuickAmountButtons`
- `TradeQuoteSummary`
- `AdvancedTradeDetails`
- `MevProtectionToggle`
- `TradeReviewModal`

### `features/launch`
- `LaunchModeSelector`
- `TokenDetailsStep`
- `LaunchConfigurationStep`
- `LaunchReviewStep`
- `ArtworkUploader`
- `FairLaunchSettings`
- `CreatorLaunchSettings`
- `FeeTransparency`
- `LaunchSummary`
- `LaunchSuccess`

### `features/community`
- `CommunityStats`
- `CommunityFilters`
- `RoomCard`
- `LivePulse`
- `TokenChat`
- `ChatMessage`
- `ChatComposer`

### `features/rewards`
- `RewardsDashboard`
- `RewardsTabs`
- `CommunityTaskList`
- `CommunityTaskRow`
- `AirdropPanel`
- `FeeClaimsPanel`
- `ReferralPanel`
- `RewardsHistory`
- `RewardsRules`

### `features/account`
- `ProfileHero`
- `ProfileStats`
- `AccountActions`
- `AccountTabs`
- `PositionsDesktopTable`
- `PositionsMobileCards`
- `AccountActivity`
- `CreatedTokens`
- `VestingSchedules`

### `features/admin`
- `AdminShell`
- `AdminNavigation`
- `AdminDashboard`
- `LaunchRequests`
- `TokenManagement`
- `UserManagement`
- `FinanceTreasury`
- `RewardsAdmin`
- `CommunityModeration`
- `TransactionMonitor`
- `SecurityRisk`
- `SystemHealth`
- `TeamPermissions`
- `AuditLog`

## Domain modules that must stay UI-independent

- bonding curve
- trade quote
- trade fee routing
- Points eligibility
- airdrop estimate
- creator allocation
- creator vesting
- launch validation
- chain metadata
- wallet address validation

