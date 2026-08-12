# Server environment contract

Required before the corresponding production capability can be enabled:

- `DATABASE_URL`
- `RPILL_AUTH_DOMAIN`
- `RPILL_AUTH_URI`
- `RPILL_INDEXER_BASE_URL`
- `RPILL_REALTIME_URL`
- `RPILL_ORACLE_BASE_URL`
- `RPILL_STORAGE_ENDPOINT`
- `RPILL_STORAGE_BUCKET`
- `RPILL_STORAGE_ACCESS_KEY_ID`
- `RPILL_STORAGE_SECRET_ACCESS_KEY`
- `RPILL_X_CLIENT_ID` and server-side X credentials
- `RPILL_TELEGRAM_BOT_TOKEN`
- `RPILL_ADMIN_AUTH_POLICY`
- `RPILL_TOKEN_FACTORY_ADDRESS_SEPOLIA`
- `RPILL_TOKEN_FACTORY_ADDRESS_ROBINHOOD`
- `RPILL_TOKEN_FACTORY_ADDRESS_BASE`
- `RPILL_BONDING_CURVE_ADDRESS_SEPOLIA`
- `RPILL_BONDING_CURVE_ADDRESS_ROBINHOOD`
- `RPILL_BONDING_CURVE_ADDRESS_BASE`
- DEX router addresses for supported production venues
- `RPILL_CLAIMS_CONTRACT_ADDRESS`

Only `NEXT_PUBLIC_RPILL_API_BASE_URL` and other explicitly public client configuration may use `NEXT_PUBLIC_*`. Secrets, private keys, verification tokens and settlement credentials must never use that prefix.
