# WalletConnect Integration Report

## Status
Implemented in the merged production working base.

## Project ID
`ceab59b429a7326a0579d1131708a126`

This is a public WalletConnect client identifier, not a wallet secret.

## Changes
- Added the official Wagmi `walletConnect` connector alongside `injected`.
- Added `@walletconnect/ethereum-provider` dependency required by the current Wagmi connector documentation.
- Preserved EIP-6963/injected wallet discovery.
- Added WalletConnect fallback for live/mobile browsers without an injected provider.
- Updated Rpill wallet modal so branded wallet choices use an injected connector when detected and WalletConnect otherwise.
- Updated direct `wallet.connect()` flows (Launch, Trading, Rewards, Account, Rooms, Admin) to fall back to WalletConnect rather than failing when no injected provider exists.
- Added the project ID to local and example environment files.

## Production deployment requirement
Add the final production HTTPS domain to the WalletConnect project allowlist. Also set `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` in the production hosting environment even though this ZIP includes `.env.local` for direct/local execution.

## Security
No private key, seed phrase, RPC secret, or signing credential was added.
