# Rpill Rebuild — Easy-Run Package

Quick start:

```bash
npm run easy
```

The first run installs dependencies automatically and starts Next.js. Open `http://localhost:3000`.

The shell, navigation, campaign slider and safe unavailable states can render without PostgreSQL. Live/indexed market cards, Activity, Leaderboard, Rooms, Rewards and Account data require PostgreSQL, applied migrations and the relevant workers. No fixture market or wallet data is silently substituted.

For the complete bundled experiment:

```bash
docker compose up -d postgres
npm run db:migrate
npm run experiment:preflight
npm run easy
```

The verified execution module is Sepolia-only. Base and Robinhood metadata remain in the wallet layer for future deployments, but they are not offered in the token-launch form.

## Production backend

This package also contains the API contracts, PostgreSQL backend implementation, workers, migrations, deployment files, and smart contracts. Production mode requires the environment and infrastructure documented in `PRODUCTION_README.md` and `docs/`.
# প্রথমে পড়ুন

এই repaired archive নিয়ে নতুন conversation বা নতুন machine-এ কাজ শুরু করলে প্রথমে [`START_HERE_BN.md`](./START_HERE_BN.md) পড়ুন। সেখানে project status, completed repairs, commands, environment requirements, remaining runtime certification এবং নতুন ChatGPT conversation-এর handoff নির্দেশনা আছে।
