# Rpill Production Environment Matrix

## Blocking for full production release
- `DATABASE_URL`
- `RPILL_AUTH_DOMAIN`, `RPILL_AUTH_URI`, `RPILL_ALLOWED_ORIGINS` using HTTPS
- server RPC URLs for Sepolia, Robinhood Mainnet and Base Mainnet
- either `RPILL_INDEXER_ADAPTER_MODULE` or `RPILL_INDEXER_WATCH_CONFIG_JSON`
- `RPILL_CHAIN_PROJECTOR_MODULE`
- `RPILL_CONTRACT_EXECUTION_MODULE`
- realtime webhook URL + secret
- social-verification provider module
- oracle base URL
- complete S3-compatible storage configuration

## Wallet connectivity
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`: required for WalletConnect fallback on browsers where no EVM wallet is injected. Injected/EIP-6963 wallets can still connect without it.
- Add the production HTTPS origin to the WalletConnect project domain allowlist before launch.

## Forbidden in production
- `RPILL_LOCAL_STORAGE_DIR`
- HTTP allowed origins
- fabricated contract addresses, ABIs, transaction hashes, provider credentials or private keys
