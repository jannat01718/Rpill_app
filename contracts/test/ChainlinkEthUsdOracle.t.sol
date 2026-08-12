// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {ChainlinkEthUsdOracle} from "../src/oracles/ChainlinkEthUsdOracle.sol";
import {MockAggregatorV3} from "../src/mocks/MockAggregatorV3.sol";

contract ChainlinkEthUsdOracleTest is Test {
    MockAggregatorV3 feed;
    ChainlinkEthUsdOracle oracle;

    function setUp() external {
        vm.warp(1_000_000);
        feed = new MockAggregatorV3(8, 1875_00000000);
        oracle = new ChainlinkEthUsdOracle(address(feed), 1 hours);
    }

    function testNormalizesEightDecimalsToE18() external view {
        assertEq(oracle.ethUsdPriceE18(), 1875 ether);
    }

    function testRejectsZeroAndNegativeAnswer() external {
        feed.setRound(2, 0, block.timestamp, 2);
        vm.expectRevert(ChainlinkEthUsdOracle.InvalidAnswer.selector);
        oracle.ethUsdPriceE18();

        feed.setRound(3, -1, block.timestamp, 3);
        vm.expectRevert(ChainlinkEthUsdOracle.InvalidAnswer.selector);
        oracle.ethUsdPriceE18();
    }

    function testRejectsStaleRound() external {
        feed.setRound(2, 1875_00000000, block.timestamp - 1 hours - 1, 2);
        vm.expectRevert(ChainlinkEthUsdOracle.StalePrice.selector);
        oracle.ethUsdPriceE18();
    }

    function testRejectsIncompleteRound() external {
        feed.setRound(2, 1875_00000000, block.timestamp, 1);
        vm.expectRevert(ChainlinkEthUsdOracle.IncompleteRound.selector);
        oracle.ethUsdPriceE18();
    }
}
