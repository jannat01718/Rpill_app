// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script} from "forge-std/Script.sol";
import {RpillLaunchFactory} from "../src/RpillLaunchFactory.sol";
import {ChainlinkEthUsdOracle} from "../src/oracles/ChainlinkEthUsdOracle.sol";
import {RpillUniswapV3Migrator} from "../src/dex/RpillUniswapV3Migrator.sol";

contract PostDeployCheck is Script {
    error WrongChain(uint256 chainId);
    error MissingCode(address target);
    error Mismatch();

    function run() external view {
        if (block.chainid != 11155111) revert WrongChain(block.chainid);
        address factoryAddress = vm.envAddress("RPILL_FACTORY_ADDRESS");
        address oracleAddress = vm.envAddress("RPILL_PRICE_ORACLE_ADDRESS");
        address migratorAddress = vm.envAddress("RPILL_DEX_MIGRATOR_ADDRESS");
        address lockerAddress = vm.envAddress("RPILL_V3_POSITION_LOCKER_ADDRESS");
        if (factoryAddress.code.length == 0) revert MissingCode(factoryAddress);
        if (oracleAddress.code.length == 0) revert MissingCode(oracleAddress);
        if (migratorAddress.code.length == 0) revert MissingCode(migratorAddress);
        if (lockerAddress.code.length == 0) revert MissingCode(lockerAddress);

        RpillLaunchFactory factory = RpillLaunchFactory(factoryAddress);
        ChainlinkEthUsdOracle oracle = ChainlinkEthUsdOracle(oracleAddress);
        RpillUniswapV3Migrator migrator = RpillUniswapV3Migrator(migratorAddress);
        if (address(factory.priceOracle()) != oracleAddress) revert Mismatch();
        if (factory.owner() != vm.envAddress("RPILL_OWNER_ADDRESS")) revert Mismatch();
        if (factory.treasury() != vm.envAddress("PROTOCOL_TREASURY_ADDRESS")) revert Mismatch();
        if (factory.communityCampaign() != vm.envAddress("RPILL_COMMUNITY_CAMPAIGN_ADDRESS")) revert Mismatch();
        if (factory.dexMigrator() != migratorAddress) revert Mismatch();
        if (address(migrator.locker()) != lockerAddress) revert Mismatch();
        if (address(migrator.positionManager()) != vm.envAddress("RPILL_UNISWAP_V3_POSITION_MANAGER_ADDRESS")) {
            revert Mismatch();
        }
        if (address(migrator.weth()) != vm.envAddress("RPILL_WETH_ADDRESS")) revert Mismatch();
        if (migrator.liquidityBeneficiary() != vm.envAddress("RPILL_LIQUIDITY_BENEFICIARY_ADDRESS")) {
            revert Mismatch();
        }
        if (oracle.ethUsdPriceE18() == 0) revert Mismatch();
    }
}
