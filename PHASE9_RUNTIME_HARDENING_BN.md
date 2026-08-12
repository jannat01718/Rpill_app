# Phase 9 Runtime Hardening Status

## সম্পন্ন কাজ

- Receipt worker-এ exclusive PostgreSQL lease ও heartbeat যোগ করা হয়েছে।
- Intent settlement এখন কেবল `submitted` status থেকে একবারই হতে পারে।
- Stale/concurrent receipt worker duplicate outbox event তৈরি করতে পারবে না।
- Indexer lease প্রতিটি গুরুত্বপূর্ণ network stage-এর পরে যাচাই হয়; lease হারালে checkpoint advance বন্ধ হয়।
- Failed outbox delivery-তে 2, 4, 8... seconds exponential retry delay যোগ হয়েছে, সর্বোচ্চ 300 seconds।
- একটি poison event আর একই batch-এ বারবার selected হয়ে পরের event-গুলোকে starve করবে না।
- Retry calculation-এর automated test যোগ হয়েছে।

## Verification

- TypeScript: PASS
- Automated tests: 12/12 PASS
- Production build: PASS, 33 routes
- Solidity static audit: PASS, 32 files, 0 static errors
- Contract math invariants: PASS

## Phase 9 শেষ করতে বাকি

- বাস্তব PostgreSQL instance-এ migration 0001–0006 প্রয়োগ ও checksum verification
- Receipt, indexer এবং outbox worker-এর database-backed integration run
- Foundry contract runtime tests

বর্তমান environment-এ PostgreSQL, Docker/Podman এবং Foundry executable নেই। তাই Phase 9 status **in progress**, complete নয়।
