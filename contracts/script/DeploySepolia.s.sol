// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script} from "forge-std/Script.sol";
import {RpillLaunchFactory} from "../src/RpillLaunchFactory.sol";
import {ChainlinkEthUsdOracle} from "../src/oracles/ChainlinkEthUsdOracle.sol";
import {RpillUniswapV3Migrator} from "../src/dex/RpillUniswapV3Migrator.sol";

/// @notice Sepolia deployment for the oracle, real Uniswap v3 migration adapter and launch factory.
contract DeploySepolia is Script {
    error WrongChain(uint256 chainId);
    error InvalidAddress();

    function run()
        external
        returns (ChainlinkEthUsdOracle oracle, RpillUniswapV3Migrator migrator, RpillLaunchFactory factory)
    {
        if (block.chainid != 11155111) revert WrongChain(block.chainid);

        uint256 deployerKey = vm.envUint("DEPLOYER_PRIVATE_KEY");
        address owner = vm.envAddress("RPILL_OWNER_ADDRESS");
        address treasury = vm.envAddress("PROTOCOL_TREASURY_ADDRESS");
        address community = vm.envAddress("RPILL_COMMUNITY_CAMPAIGN_ADDRESS");
        address liquidityBeneficiary = vm.envAddress("RPILL_LIQUIDITY_BENEFICIARY_ADDRESS");
        address ethUsdFeed = vm.envAddress("RPILL_ETH_USD_FEED_ADDRESS");
        address positionManager = vm.envAddress("RPILL_UNISWAP_V3_POSITION_MANAGER_ADDRESS");
        address weth = vm.envAddress("RPILL_WETH_ADDRESS");
        uint256 oracleMaxAge = vm.envOr("RPILL_ORACLE_MAX_AGE_SECONDS", uint256(3600));
        uint24 feeTier = uint24(vm.envOr("RPILL_UNISWAP_V3_FEE_TIER", uint256(3000)));
        uint16 maxPriceDeviationBps = uint16(vm.envOr("RPILL_V3_MAX_SQRT_PRICE_DEVIATION_BPS", uint256(50)));
        uint16 maxUnusedBps = uint16(vm.envOr("RPILL_V3_MAX_UNUSED_BPS", uint256(10)));

        if (
            owner == address(0) || treasury == address(0) || community == address(0)
                || liquidityBeneficiary == address(0) || ethUsdFeed == address(0) || positionManager == address(0)
                || weth == address(0)
        ) revert InvalidAddress();

        vm.startBroadcast(deployerKey);
        oracle = new ChainlinkEthUsdOracle(ethUsdFeed, oracleMaxAge);
        migrator = new RpillUniswapV3Migrator(
            positionManager, weth, liquidityBeneficiary, feeTier, maxPriceDeviationBps, maxUnusedBps
        );
        factory = new RpillLaunchFactory(owner, treasury, community, address(oracle), address(migrator));
        vm.stopBroadcast();
    }
}
