# Rpill v0.18.8 Final Source Release Report

## ১০টি Phase-এর অবস্থা

Phase 1–10 source repair, hardening এবং release verification সম্পন্ন। এই release-এ `.env.local`, `contracts/.env.sepolia`, সব Solidity source, migration, integration adapter, test এবং audit report রাখা হয়েছে। মূল uploaded ZIP পরিবর্তন করা হয়নি।

## Phase 9–10-এ শেষ সংশোধন

- Receipt worker duplicate settlement/outbox event প্রতিরোধে renewable exclusive lease ব্যবহার করে।
- Indexer lease হারালে stale worker checkpoint advance করতে পারে না।
- Failed outbox delivery exponential delay পায় এবং queue starvation সৃষ্টি করে না।
- Indexer কেবল configured watch chains চালায়; বর্তমান experiment Sepolia-only।
- Referral database attribution buy/sell contract call-এ referrer address হিসেবে যায়; on-chain referral fee এখন accrue হতে পারে।
- Migration, status এবং worker commands `.env.local` নিজে load করে।
- Restricted/Termux-like environment compatibility-এর জন্য direct `tsx` CLI বাদ দিয়ে `node --import tsx` ব্যবহার করা হয়েছে।
- Sepolia deployment checker-ও `.env.local` load করে এবং live chain verification সম্পন্ন করেছে।

## Final verification

- TypeScript: PASS
- Automated tests: 16/16 PASS
- Production build: PASS, 33 routes
- Production dependency vulnerabilities: 0
- Solidity static audit: PASS, 32 files, 0 errors
- Contract math invariants: PASS
- Live Sepolia deployment/configuration/oracle checks: PASS
- ZIP integrity: final packaging-এর সময় যাচাই করা হবে

## Release boundary

এটি final **source release**। বাস্তব deployment certification-এর জন্য PostgreSQL service, applied migrations, configured realtime transport এবং Foundry executable দরকার। বর্তমান audit container-এ এগুলো নেই; probes শুরু হয়েছে এবং অনুপস্থিত service-এ প্রত্যাশামতো fail-closed হয়েছে। কোনো real-money readiness claim করা হচ্ছে না।
