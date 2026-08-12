# Rpill v0.18.7 Interim Repair Report (Phase 8 checkpoint)

## ফলাফল

Phase 1–8 সম্পন্ন হয়েছে। Phase 9 runtime/integration hardening চলছে এবং Phase 10 final release verification এখনো বাকি। Wallet authentication, Sepolia execution guard, token launch ও artwork upload, buy/sell lifecycle, প্রতি eligible trade-এ ২০ Points, Activity, Leaderboard, Profile, Rewards tasks, referral, vesting, Rooms, Admin এবং slider/ticker—Phase 8 পর্যন্ত audit scope-এ যাচাই ও সংশোধন করা হয়েছে।

## গুরুত্বপূর্ণ সুরক্ষা ও consistency

- Launch ও trade কেবল verified Sepolia deployment-এ চালু।
- Session পুনর্ব্যবহারের আগে wallet address ও chain দুটোই মেলে।
- Artwork server-side byte signature, MIME, size ও dimension দিয়ে যাচাই হয়।
- Sell approval receipt সফল না হলে sell transaction শুরু হয় না।
- Eligible finalized app trade-এ ২০ Points; minimum USD threshold, দৈনিক ১০-trade cap এবং chain+transaction uniqueness প্রয়োগ হয়।
- Referral attribution signed-wallet authentication-এ একবার প্রয়োগ হয়; self-referral ও duplicate attribution বন্ধ।
- Creator vesting contract-এর সঙ্গে সামঞ্জস্যপূর্ণ: ২০% immediate, ৮০% over 60 days।
- Admin authorization server-side; backend-এ নেই এমন control-গুলো read-only।
- Static ticker আর live price হিসেবে উপস্থাপিত হয় না; slider motion ও focus behavior ঠিক করা হয়েছে।

## Final checks

- `npm run typecheck`: PASS
- `npm test`: PASS — 11/11
- `npm run build`: PASS — 33 routes
- `npm audit --omit=dev`: PASS — 0 vulnerabilities
- Source scan: application source-এ unsafe eval/dynamic HTML injection পাওয়া যায়নি

## পরিবেশ-নির্ভর বাকি যাচাই

- PostgreSQL চালু না থাকায় live migration/integration preflight এই audit machine-এ চালানো যায়নি; preflight প্রত্যাশামতো fail-closed হয়েছে।
- Foundry ইনস্টল না থাকায় Solidity runtime test পুনরায় চালানো যায়নি। Deploy করার আগে PostgreSQL migration, worker/indexer এবং Foundry suite আপনার deployment environment-এ চালাতে হবে।
- Webpack build-এ upstream `viem/ox` dynamic-import warning থাকে; build সফল এবং এটি application runtime failure নয়।

মূল uploaded v0.18.6 ZIP অপরিবর্তিত রাখা হয়েছে। আগে final নামে তৈরি v0.18.7 archive-টি Phase 8 checkpoint; Phase 10 শেষ না হওয়া পর্যন্ত সেটি final release নয়।
