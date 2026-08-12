# Sepolia execution integration — Stage 7

## Verified deployment

The Sepolia deployment was verified on-chain with `PostDeployCheck.s.sol` before this integration was activated.

- Chain ID: `11155111`
- Factory: `0x8eF25774F5f4df852f1fcAaf1949814F1623aCAa`
- Price oracle: `0x97ecd019BD767AeBe01FefFc886cf9EaF8f6065b`
- DEX migrator: `0xe12a704249B7aE928daaA5906785560101D0EFf1`
- Position locker: `0x5c49a8fda61daf2439744b0f28116b6a9d7e414e`
- Position manager: `0x1238536071E1c677A632429e3655c799b22cDA52`
- WETH: `0xfff9976782d46cc05630d1f6ebab18b2324d6b14`

`contracts/deployments/sepolia.json` is the deployment evidence manifest and `src/contracts/deployments.ts` is the application registry.

## Launch execution now wired

`integrations/contract-execution.mjs` implements the production contract execution module used by `RPILL_CONTRACT_EXECUTION_MODULE`.

For launch intents it:

1. accepts only Sepolia chain ID 11155111;
2. reads `creationFeeWei(mode)` from the verified Factory through `RPILL_RPC_URL_SEPOLIA`;
3. prepares a payable `createLaunch(name,symbol,mode,creatorAllocationBps,creatorFeeBps,maxWalletProtection)` call;
4. returns the verified Factory as the transaction destination;
5. never receives or uses a wallet private key—the connected wallet remains the signer.

`PostgresExecutionService` now loads the persisted launch request and passes the exact on-chain launch parameters into the execution module. This removes the previous placeholder launch integration.

## Intentional fail-closed limits

This Stage 7 module is launch-only. Trade, claims and vesting-release execution deliberately throw instead of creating fake or guessed transactions.

Initial purchase is also fail-closed when greater than zero. The Factory creates the token/curve in one transaction, while the requested initial curve purchase requires a second transaction after the launch receipt identifies the new curve address. Until that two-step orchestration is implemented, the first verified Sepolia launch must use an initial purchase of `0`.

## Production environment

The project expects the execution module at:

`/opt/rpill/integrations/contract-execution.mjs`

and requires a working HTTPS Sepolia endpoint in `RPILL_RPC_URL_SEPOLIA`.

## Validation performed for this package

- Sepolia manifest JSON parse: PASS
- Changed TS/TSX syntax transpilation: PASS
- Execution module JavaScript syntax: PASS
- WalletConnect-enabled wallet config preserved
- Smart-contract source untouched
- Full npm typecheck/build could not be rerun in the packaging environment because dependency installation timed out; the same project had passed TypeScript checking in Termux immediately before this Stage 7 patch, and changed TypeScript files were syntax-checked independently here.
