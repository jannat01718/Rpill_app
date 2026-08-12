# Stage 7.1 Wallet Connection Fix

This patch is based on the Stage 7 security-hardened master.

## Fixed

- A failed injected-wallet attempt no longer terminates the connection flow.
- MetaMask and other catalog wallets automatically fall back to WalletConnect when a stale/mobile injected connector cannot connect.
- The generic `Connect wallet` action now also continues to WalletConnect after a failed injected attempt.
- Wagmi automatic reconnect-on-mount is disabled to prevent stale MetaMask session restoration from creating repeated unhandled connection failures on mobile browsers.
- Wallet UI no longer claims an injected catalog match is definitely "Detected"; it describes the direct path plus WalletConnect fallback.
- `@x402/core`, `@x402/evm`, and `@x402/svm` are pinned to the Termux-validated 2.20.0 line so clean installs include the peer modules required by the Base/Coinbase connector dependency graph.

## Preserved

- Sepolia deployment registry and verified contract addresses.
- Stage 7 server-side launch execution binding.
- WalletConnect Project ID configuration.
- Security hardening overrides.
- No social-login providers.

## Expected mobile behavior

On ordinary Android Chrome, selecting MetaMask/Trust/OKX/etc. may not have a usable injected provider. The app will try a genuine direct connector when available and then automatically open WalletConnect if the direct attempt fails. In a wallet's own in-app browser, the direct injected route can succeed without WalletConnect.
