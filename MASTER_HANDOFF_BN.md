# RPILL v0.18.9 — Master Handoff

এই ZIP-টি RPILL experimental Sepolia/local project-এর সর্বশেষ পূর্ণ source handoff। নতুন conversation-এ প্রথমে `START_HERE_BN.md`, এই file এবং `FINAL_VERIFICATION_REPORT_V0.18.9_BN.md` পড়তে হবে। `docs/history/` ও v0.18.4–v0.18.8 নামের reports শুধু historical context; কোনো conflict হলে v0.18.9 documents প্রাধান্য পাবে।

## Package contents

- Complete Next.js frontend এবং API source
- PostgreSQL migrations `0001`–`0006`
- Wallet authentication এবং execution-intent backend
- Sepolia token creation, bonding-curve Buy/Sell, ETH fee claim ও vesting release mappings
- Indexer, event projector, receipt worker এবং outbox worker
- Market/Explore, campaign banner, token chart, Activity, Leaderboard, Account/Profile, Rewards, Community Rooms ও Admin UI
- প্রতি eligible confirmed trade-এর 20 points logic ও daily eligibility limit
- Solidity contracts, interfaces, test mocks, Foundry tests এবং Sepolia deployment registry
- Experimental `.env.local` ও `contracts/.env.sepolia` (funded private key নেই)

## Current behavior

- Verified execution network Sepolia-only। Base/Robinhood execution intentionally disabled।
- Injected wallets যেমন MetaMask WalletConnect project ID ছাড়াই connect করতে পারে। Mobile QR WalletConnect-এর জন্য `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` দিতে হবে।
- Token launch-এর initial purchase একই transaction-এ enabled নয়। প্রথমে token create, এরপর indexed curve থেকে আলাদা Buy করতে হবে।
- Live token cards, rooms, charts, rewards, account balances ও activity-এর জন্য PostgreSQL migrations এবং workers চালু থাকতে হবে। Missing backend data fabricated sample দিয়ে পূরণ করা হয় না।
- `/api/v1/dev-storage/[...key]` development-only local-storage delivery route; production-এ সবসময় 404।

## Local startup order

1. `npm ci --legacy-peer-deps --no-audit`
2. PostgreSQL চালু করুন: `docker compose up -d postgres`
3. `npm run db:migrate`
4. `npm run db:status`
5. `npm run experiment:preflight`
6. `npm run dev`
7. আলাদা terminals-এ `npm run worker:indexer`, `npm run worker:receipts` এবং realtime configured থাকলে `npm run worker:outbox`
8. `http://localhost:3000/market` খুলুন

## Contract verification

Gate scripts এখন project root বা যেকোনো working directory থেকে চালানো যায়:

```bash
bash contracts/stage4-gate.sh
bash contracts/stage6-gate.sh
```

Foundry না থাকলে অন্তত:

```bash
python3 contracts/stage4-static-audit.py
python3 contracts/test_math_invariants.py
```

## Release boundary

এটি experimental Sepolia/local source release—mainnet বা real-money security certification নয়। Real deployment-এর আগে production secrets, hardened infrastructure, applied migrations, live worker monitoring, full wallet E2E এবং independent professional smart-contract audit প্রয়োজন।
