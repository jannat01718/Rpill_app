# Rpill v0.18.9 — প্রথমে এই ফাইলটি পড়ুন

এই ZIP একটি self-contained final source handoff। আগের ChatGPT conversation না থাকলেও এই document এবং এর referenced reportগুলো পড়ে কাজ চালিয়ে নেওয়া যাবে।

## 1. পরিচয় ও নিরাপত্তা সীমা

- Project: Rpill token launch, bonding curve trading, rewards এবং community UI
- Release: `0.18.9`
- Execution network: verified **Sepolia testnet only**
- Base এবং Robinhood: metadata/UI definition আছে, কিন্তু verified deployment না থাকায় launch/trade execution disabled
- `.env.local` ও `contracts/.env.sepolia` ইচ্ছাকৃতভাবে রাখা experimental values; real-money production credential হিসেবে ব্যবহার করা যাবে না
- মূল uploaded v0.18.6 archive পরিবর্তন করা হয়নি; এটি আলাদা repaired release

## 2. ১০টি Phase-এর অবস্থা

Phase 1–10 source repair-এর পরে v0.18.9 portability/documentation verification সম্পন্ন। বর্তমান authoritative ফল: `FINAL_VERIFICATION_REPORT_V0.18.9_BN.md`। Phase history: `PHASED_REPAIR_STATUS_BN.md`।

প্রধান completed কাজ:

- Sepolia-only execution guard ও live verified deployment checks
- Wallet connect/network switch/session address+chain consistency
- Token artwork upload এবং server-side PNG/JPEG/WebP validation
- Launch, buy, sell, approval receipt এবং transaction intent lifecycle
- Eligible finalized trade-এ ২০ Points; $50 minimum, দৈনিক সর্বোচ্চ 10, replay-safe uniqueness
- Activity, Leaderboard, Profile, token Trades ও chart data
- Rewards tasks, referral attribution, on-chain referral fee forwarding, fee claim
- Creator vesting: 20% immediate এবং 80% over 60 days
- Rooms polling, report/follow/message flows
- Admin server authorization; unconfigured controls read-only
- Banner/slider accessibility ও static ticker disclosure
- Receipt/indexer worker leases, outbox retry/backoff এবং configured-chain filtering

## 3. Archive-এর গুরুত্বপূর্ণ ফাইল

| ফাইল/ফোল্ডার | কাজ |
|---|---|
| `README.md` | সাধারণ setup ও project documentation |
| `START_HERE_BN.md` | নতুন session-এর master handoff |
| `NEW_CONVERSATION_PROMPT_BN.txt` | নতুন ChatGPT tab-এ paste করার prompt |
| `FINAL_VERIFICATION_REPORT_V0.18.9_BN.md` | বর্তমান final verification report |
| `FINAL_RELEASE_REPORT_V0.18.8_BN.md` | আগের release-এর historical report |
| `REMAINING_RUNTIME_WORK_BN.md` | external runtime-dependent কাজ |
| `PHASED_REPAIR_STATUS_BN.md` | Phase 1–10 history |
| `package.json` | install/run/build/test/worker commands |
| `.env.local` | experimental app/runtime configuration |
| `contracts/.env.sepolia` | experimental contract configuration |
| `contracts/src/` | Solidity contracts |
| `contracts/test/` | Foundry tests |
| `contracts/deployments/sepolia.json` | verified Sepolia manifest |
| `src/server/db/migrations/` | PostgreSQL migrations 0001–0006 |
| `integrations/` | contract execution ও chain projector adapters |
| `tests/` | Node automated regression tests |

## 4. প্রথমবার চালানোর command

Node.js 20.9+ এবং npm 10+ লাগবে। Project directory-তে:

```bash
npm install --legacy-peer-deps --no-audit
npm run typecheck
npm test
npm run build
```

UI experimental preview:

```bash
npm run easy
```

`easy` PostgreSQL না পেলে warning দিয়ে UI চালু করবে। Indexed Market, Activity, Rewards, Rooms এবং Account data-এর জন্য PostgreSQL দরকার।

## 5. PostgreSQL চালু থাকলে

`.env.local`-এর `DATABASE_URL` অনুযায়ী PostgreSQL service চালু করে:

```bash
npm run db:migrate
npm run db:status
npm run experiment:preflight
npm run worker:indexer
npm run worker:receipts
```

Realtime webhook configured থাকলে:

```bash
npm run worker:outbox
```

Worker commands `.env.local` নিজে load করে এবং restricted/Termux-like environment-এর জন্য `node --import tsx` ব্যবহার করে।

## 6. Smart-contract verification

Static verification যেকোনো Python 3 environment-এ:

```bash
python3 contracts/test_math_invariants.py
python3 contracts/stage4-static-audit.py
npm run contracts:verify:sepolia
```

Foundry installed থাকলে:

```bash
bash contracts/test-contracts.sh
```

## 7. সর্বশেষ verified ফলাফল

- TypeScript: PASS
- Automated tests: 16/16 PASS
- Production build: PASS, 33 routes
- Production dependency vulnerabilities: 0
- Solidity static audit: PASS, 32 files, 0 errors
- Contract math invariants: PASS
- Deployment manifest/address consistency: PASS
- Live signed Sepolia wallet transaction: এই environment-এ চালানো হয়নি
- Known build warning: upstream `viem/ox` dynamic import warning; build সফল

## 8. External runtime-dependent অবস্থা

Source release final হলেও deployment certification-এর কিছু কাজ environment-dependent:

- এই audit container-এ PostgreSQL service ছিল না (`127.0.0.1:5432` connection refused)
- Realtime webhook transport configured ছিল না; Rooms 5-second polling ব্যবহার করে
- Foundry executable ছিল না
- Test wallet দিয়ে actual signed launch/buy/sell/claim transaction পাঠানো হয়নি

এগুলো source defect হিসেবে লুকানো হয়নি। বিস্তারিত execution order: `REMAINING_RUNTIME_WORK_BN.md`।

## 9. নতুন ChatGPT tab-এ কী করবেন

1. এই সম্পূর্ণ ZIP upload করুন।
2. `NEW_CONVERSATION_PROMPT_BN.txt`-এর লেখা paste করুন।
3. Assistant-কে আগে `START_HERE_BN.md`, `MASTER_HANDOFF_BN.md`, `FINAL_VERIFICATION_REPORT_V0.18.9_BN.md` এবং `REMAINING_RUNTIME_WORK_BN.md` পড়তে বলুন।
4. কোনো পুরোনো ZIP-এর সঙ্গে source merge করতে দেবেন না। এই v0.18.9 archive-কেই baseline ধরতে বলুন।
5. PostgreSQL/Foundry না থাকলে assistant যেন runtime tests “PASS” দাবি না করে।

## 10. পরিবর্তনের নিয়ম

- `.env`/`.sol`/reports ইচ্ছাকৃত—clean-up নামে delete করা যাবে না
- verified deployment ছাড়া Base/Robinhood execution enable করা যাবে না
- reward rule বদলানো যাবে না: eligible trade = ২০ Points, $50 minimum, daily cap 10
- vesting rule বদলানো যাবে না: creator allocation-এর 20% immediate, 80% over 60 days
- original uploaded archive বা unrelated user files overwrite করা যাবে না
- পরিবর্তনের পর minimum verification: typecheck, tests, build, dependency audit এবং ZIP integrity

এই document-ই নতুন conversation-এর authoritative starting point।
