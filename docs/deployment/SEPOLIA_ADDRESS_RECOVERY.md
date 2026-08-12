# Sepolia address recovery handoff

The project contains user-supplied historical Sepolia contract addresses associated with deployer `0x9a5c73954fA41e462EA1BfD362909B9Fd2298d8e`. They are stored in `contracts/deployments/sepolia-recovered-candidates.json`.

The deployment script creates contracts in this order:

1. `ChainlinkEthUsdOracle`
2. `RpillUniswapV3Migrator`
3. `RpillLaunchFactory`

Three candidate runs are recorded. Run 3 is marked as the latest candidate, but **none of these addresses are activated by this merge**. The existing `contracts/deployments/sepolia.json` remains the authoritative active manifest until the recovered set is verified on-chain.

## Required verification before activation

- Confirm bytecode exists at the candidate Oracle, Migrator, and Factory addresses on Sepolia.
- Confirm Factory references the expected Oracle and Migrator.
- Confirm Migrator's position-locker relationship.
- Recover/capture deployment transaction hashes and block numbers.
- Execute `contracts/script/PostDeployCheck.s.sol`.
- Update the active deployment manifest and production env only after all checks pass.

This separation prevents an unverified historical address from silently becoming a production dependency.
