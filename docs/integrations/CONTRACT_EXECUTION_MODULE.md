# Contract execution module contract

`RPILL_CONTRACT_EXECUTION_MODULE` must point to a trusted server-side module. It must export `createContractExecutionModule()` or a default object implementing `ContractExecutionModule` from `src/server/integrations/contracts/types.ts`.

The module owns all protocol-specific truth that Rpill must not guess:

- deployed contract addresses
- verified ABI definitions
- factory/bonding-curve/router/claims operation mapping
- operation arguments
- payable ETH value

The core server validates the returned chain and address and uses Viem `encodeFunctionData`. It does **not** hold a private key. The browser wallet signs the encoded intent.

For trade calls, the requested `chainId`, symbol, side, raw amount and slippage are passed to the module. For launch and vesting calls, Rpill verifies ownership and the expected chain before accepting the module's call specification.
