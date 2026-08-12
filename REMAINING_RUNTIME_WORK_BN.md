# Remaining Runtime Work — Started

Final source phase শেষ হওয়ার পর environment-dependent কাজ শুরু করা হয়েছে।

## Probe ফলাফল

- PostgreSQL: `127.0.0.1:5432`-এ connection refused; service এই environment-এ চালু নেই।
- Database migrations: service না থাকায় apply করা যায়নি।
- Indexer/receipt workers: command ও configuration loading ঠিক; database connection পর্যন্ত পৌঁছে fail-closed হয়েছে।
- Outbox worker: realtime webhook intentionally unconfigured বলে fail-closed হয়েছে।
- Foundry: executable নেই; runtime Solidity suite চালানো যায়নি।

## Service পাওয়া গেলে execution order

1. `npm run db:migrate`
2. `npm run db:status`
3. `npm run experiment:preflight`
4. `npm run worker:indexer`
5. `npm run worker:receipts`
6. Realtime webhook configure করা থাকলে `npm run worker:outbox`
7. `cd contracts && ./test-contracts.sh`
8. Test wallet দিয়ে launch, buy, sell, +20 Points, referral fee, fee claim এবং vesting release end-to-end যাচাই

এই কাজগুলো source defect নয়; external runtime/service availability অপেক্ষমাণ।
