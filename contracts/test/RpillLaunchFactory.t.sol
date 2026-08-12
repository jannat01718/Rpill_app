// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {RpillLaunchFactory} from "../src/RpillLaunchFactory.sol";
import {RpillBondingCurve} from "../src/RpillBondingCurve.sol";
import {RpillToken} from "../src/RpillToken.sol";
import {CreatorVestingVault} from "../src/CreatorVestingVault.sol";
import {MockPriceOracle} from "../src/mocks/MockPriceOracle.sol";
import {MockDexMigrator} from "../src/mocks/MockDexMigrator.sol";

contract RpillLaunchFactoryTest is Test {
    address owner = makeAddr("owner");
    address treasury = makeAddr("treasury");
    address community = makeAddr("community");
    address creator = makeAddr("creator");
    MockPriceOracle oracle;
    MockDexMigrator migrator;
    RpillLaunchFactory factory;

    function setUp() external {
        oracle = new MockPriceOracle(1_875 ether);
        migrator = new MockDexMigrator(makeAddr("pair"));
        factory = new RpillLaunchFactory(owner, treasury, community, address(oracle), address(migrator));
        vm.deal(creator, 100 ether);
    }

    function testFairLaunchAllocationAndCreationFee() external {
        uint256 fee = factory.creationFeeWei(RpillLaunchFactory.LaunchMode.Fair);
        assertApproxEqAbs(fee, 0.001066666666666666 ether, 2);

        vm.prank(creator);
        (, address tokenAddress, address curveAddress, address vaultAddress) =
            factory.createLaunch{value: fee}("Fair Token", "FAIR", RpillLaunchFactory.LaunchMode.Fair, 0, 0, false);

        RpillToken token = RpillToken(tokenAddress);
        RpillBondingCurve curve = RpillBondingCurve(payable(curveAddress));
        assertEq(vaultAddress, address(0));
        assertEq(token.totalSupply(), 1_000_000_000 ether);
        assertEq(token.balanceOf(curveAddress), 1_000_000_000 ether);
        assertEq(curve.curveInventory(), 859_375_000 ether);
        assertEq(curve.dexLiquidityReserve(), 140_625_000 ether);
        assertEq(address(curve.migrator()), address(migrator));
        assertEq(treasury.balance, fee);
    }

    function testCreatorLaunchTwoPercentAllocationSplitsTwentyEighty() external {
        uint256 fee = factory.creationFeeWei(RpillLaunchFactory.LaunchMode.Creator);
        vm.prank(creator);
        (, address tokenAddress, address curveAddress, address vaultAddress) = factory.createLaunch{value: fee}(
            "Creator Token", "CRT", RpillLaunchFactory.LaunchMode.Creator, 200, 80, true
        );

        RpillToken token = RpillToken(tokenAddress);
        CreatorVestingVault vault = CreatorVestingVault(vaultAddress);
        RpillBondingCurve curve = RpillBondingCurve(payable(curveAddress));

        assertEq(token.balanceOf(creator), 4_000_000 ether);
        assertEq(token.balanceOf(vaultAddress), 16_000_000 ether);
        assertEq(vault.totalVestedAllocation(), 16_000_000 ether);
        assertEq(vault.duration(), 60 days);
        assertEq(curve.curveInventory(), 839_375_000 ether);
        assertEq(curve.dexLiquidityReserve(), 140_625_000 ether);
        assertEq(token.balanceOf(curveAddress), 980_000_000 ether);
        assertEq(curve.creatorFeeBps(), 80);
        assertTrue(curve.maxWalletProtection());
    }

    function testFairLaunchRejectsCreatorConfiguration() external {
        uint256 fee = factory.creationFeeWei(RpillLaunchFactory.LaunchMode.Fair);
        vm.prank(creator);
        vm.expectRevert(RpillLaunchFactory.InvalidCreatorConfiguration.selector);
        factory.createLaunch{value: fee}("Bad Fair", "BAD", RpillLaunchFactory.LaunchMode.Fair, 1, 0, false);
    }

    function testCreatorLaunchRejectsFeeAboveEightyBps() external {
        uint256 fee = factory.creationFeeWei(RpillLaunchFactory.LaunchMode.Creator);
        vm.prank(creator);
        vm.expectRevert(RpillLaunchFactory.InvalidCreatorConfiguration.selector);
        factory.createLaunch{value: fee}("Bad Creator", "BAD", RpillLaunchFactory.LaunchMode.Creator, 0, 81, false);
    }

    function testRejectsInvalidSymbolAndDuplicateSymbol() external {
        uint256 fee = factory.creationFeeWei(RpillLaunchFactory.LaunchMode.Fair);
        vm.prank(creator);
        vm.expectRevert(RpillLaunchFactory.InvalidTokenMetadata.selector);
        factory.createLaunch{value: fee}("Bad Symbol", "bad", RpillLaunchFactory.LaunchMode.Fair, 0, 0, false);

        vm.prank(creator);
        factory.createLaunch{value: fee}("First Token", "SAME", RpillLaunchFactory.LaunchMode.Fair, 0, 0, false);
        vm.prank(creator);
        vm.expectRevert(RpillLaunchFactory.DuplicateSymbol.selector);
        factory.createLaunch{value: fee}("Second Token", "SAME", RpillLaunchFactory.LaunchMode.Fair, 0, 0, false);
    }

    function testOnlyOwnerCanChangeMigrator() external {
        MockDexMigrator nextMigrator = new MockDexMigrator(makeAddr("nextPair"));
        vm.prank(creator);
        vm.expectRevert(RpillLaunchFactory.Unauthorized.selector);
        factory.setDexMigrator(address(nextMigrator));

        vm.prank(owner);
        factory.setDexMigrator(address(nextMigrator));
        assertEq(factory.dexMigrator(), address(nextMigrator));
    }

    function testOwnerConfigurationRejectsNonContractOracleAndMigrator() external {
        vm.prank(owner);
        vm.expectRevert(RpillLaunchFactory.InvalidContract.selector);
        factory.setPriceOracle(makeAddr("notOracle"));

        vm.prank(owner);
        vm.expectRevert(RpillLaunchFactory.InvalidContract.selector);
        factory.setDexMigrator(makeAddr("notMigrator"));
    }

    function testOnlyOwnerCanChangeOracleFeeDestinationsAndOwnership() external {
        MockPriceOracle nextOracle = new MockPriceOracle(2_000 ether);
        address nextTreasury = makeAddr("nextTreasury");
        address nextCommunity = makeAddr("nextCommunity");
        address nextOwner = makeAddr("nextOwner");

        vm.startPrank(creator);
        vm.expectRevert(RpillLaunchFactory.Unauthorized.selector);
        factory.setPriceOracle(address(nextOracle));
        vm.expectRevert(RpillLaunchFactory.Unauthorized.selector);
        factory.setFeeDestinations(nextTreasury, nextCommunity);
        vm.expectRevert(RpillLaunchFactory.Unauthorized.selector);
        factory.transferOwnership(nextOwner);
        vm.stopPrank();

        vm.startPrank(owner);
        factory.setPriceOracle(address(nextOracle));
        factory.setFeeDestinations(nextTreasury, nextCommunity);
        factory.transferOwnership(nextOwner);
        vm.stopPrank();

        assertEq(address(factory.priceOracle()), address(nextOracle));
        assertEq(factory.treasury(), nextTreasury);
        assertEq(factory.communityCampaign(), nextCommunity);
        assertEq(factory.owner(), nextOwner);
    }
}

contract RpillLaunchFactoryPauseTest is Test {
    address owner = makeAddr("pauseOwner");
    address treasury = makeAddr("pauseTreasury");
    address community = makeAddr("pauseCommunity");
    address creator = makeAddr("pauseCreator");
    address buyer = makeAddr("pauseBuyer");

    RpillLaunchFactory factory;
    RpillBondingCurve curve;

    function setUp() external {
        MockPriceOracle oracle = new MockPriceOracle(1_875 ether);
        MockDexMigrator migrator = new MockDexMigrator(makeAddr("pausePair"));
        factory = new RpillLaunchFactory(owner, treasury, community, address(oracle), address(migrator));
        vm.deal(creator, 10 ether);
        vm.deal(buyer, 10 ether);

        uint256 fee = factory.creationFeeWei(RpillLaunchFactory.LaunchMode.Fair);
        vm.prank(creator);
        (,, address curveAddress,) =
            factory.createLaunch{value: fee}("Pause Token", "PAUS", RpillLaunchFactory.LaunchMode.Fair, 0, 0, false);
        curve = RpillBondingCurve(payable(curveAddress));
    }

    function testOnlyOwnerControlsCreationPause() external {
        vm.prank(creator);
        vm.expectRevert(RpillLaunchFactory.Unauthorized.selector);
        factory.setCreationPaused(true);

        vm.prank(owner);
        factory.setCreationPaused(true);
        assertTrue(factory.creationPaused());
    }

    function testCreationPauseBlocksNewLaunchesWithoutAffectingExistingCurve() external {
        vm.prank(owner);
        factory.setCreationPaused(true);

        uint256 fee = factory.creationFeeWei(RpillLaunchFactory.LaunchMode.Fair);
        vm.prank(creator);
        vm.expectRevert(RpillLaunchFactory.CreationPaused.selector);
        factory.createLaunch{value: fee}("Blocked Token", "BLKD", RpillLaunchFactory.LaunchMode.Fair, 0, 0, false);

        vm.prank(buyer);
        uint256 out = curve.buy{value: 0.1 ether}(0, address(0), block.timestamp + 1 hours);
        assertGt(out, 0);
    }

    function testTradingPauseBlocksBuyAndSellButQuotesRemainReadable() external {
        vm.prank(buyer);
        uint256 bought = curve.buy{value: 0.5 ether}(0, address(0), block.timestamp + 1 hours);
        assertGt(bought, 0);

        vm.prank(owner);
        factory.setTradingPaused(true);
        assertTrue(factory.tradingPaused());

        (uint256 quoted,,) = curve.quoteBuy(0.1 ether);
        assertGt(quoted, 0);

        vm.prank(buyer);
        vm.expectRevert(RpillBondingCurve.TradingPaused.selector);
        curve.buy{value: 0.1 ether}(0, address(0), block.timestamp + 1 hours);

        vm.startPrank(buyer);
        RpillToken(address(curve.token())).approve(address(curve), bought / 2);
        vm.expectRevert(RpillBondingCurve.TradingPaused.selector);
        curve.sell(bought / 2, 0, address(0), block.timestamp + 1 hours);
        vm.stopPrank();
    }

    function testOnlyOwnerControlsTradingPauseAndCanResume() external {
        vm.prank(creator);
        vm.expectRevert(RpillLaunchFactory.Unauthorized.selector);
        factory.setTradingPaused(true);

        vm.prank(owner);
        factory.setTradingPaused(true);
        vm.prank(owner);
        factory.setTradingPaused(false);

        vm.prank(buyer);
        uint256 out = curve.buy{value: 0.1 ether}(0, address(0), block.timestamp + 1 hours);
        assertGt(out, 0);
    }
}
