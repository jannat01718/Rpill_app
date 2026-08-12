// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {RpillLaunchFactory} from "../src/RpillLaunchFactory.sol";
import {RpillBondingCurve} from "../src/RpillBondingCurve.sol";
import {RpillToken} from "../src/RpillToken.sol";
import {MockPriceOracle} from "../src/mocks/MockPriceOracle.sol";
import {MockDexMigrator} from "../src/mocks/MockDexMigrator.sol";

contract RpillBondingCurveTest is Test {
    address owner = makeAddr("owner");
    address treasury = makeAddr("treasury");
    address community = makeAddr("community");
    address creator = makeAddr("creator");
    address buyer = makeAddr("buyer");
    address referrer = makeAddr("referrer");

    RpillLaunchFactory factory;
    RpillBondingCurve curve;
    RpillToken token;
    MockDexMigrator migrator;

    function setUp() external {
        MockPriceOracle oracle = new MockPriceOracle(1_875 ether);
        migrator = new MockDexMigrator(makeAddr("pair"));
        factory = new RpillLaunchFactory(owner, treasury, community, address(oracle), address(migrator));
        vm.deal(creator, 100 ether);
        vm.deal(buyer, 100 ether);
        uint256 fee = factory.creationFeeWei(RpillLaunchFactory.LaunchMode.Fair);
        vm.prank(creator);
        (, address tokenAddress, address curveAddress,) =
            factory.createLaunch{value: fee}("Fair Token", "FAIR", RpillLaunchFactory.LaunchMode.Fair, 0, 0, false);
        token = RpillToken(tokenAddress);
        curve = RpillBondingCurve(payable(curveAddress));
    }

    function testBuyRoutesPlatformFeeAndKeepsFeeOutsideNetReserve() external {
        uint256 gross = 1 ether;
        vm.prank(buyer);
        uint256 tokensOut = curve.buy{value: gross}(0, referrer, block.timestamp + 1 hours);
        assertGt(tokensOut, 0);
        assertEq(curve.netEthRaised(), 0.988 ether);

        uint256 platformFee = 0.012 ether;
        assertEq(curve.feeCredit(treasury), platformFee * 75 / 100);
        assertEq(curve.feeCredit(referrer), platformFee * 20 / 100);
        assertEq(curve.feeCredit(community), platformFee * 5 / 100);
        assertEq(address(curve).balance, gross);
    }

    function testNoReferrerRedirectsReferralShareToCommunity() external {
        vm.prank(buyer);
        curve.buy{value: 1 ether}(0, address(0), block.timestamp + 1 hours);
        assertEq(curve.feeCredit(treasury), 0.009 ether);
        assertEq(curve.feeCredit(community), 0.003 ether);
    }

    function testRoundTripSellReducesSoldTokensAndReserve() external {
        vm.prank(buyer);
        uint256 bought = curve.buy{value: 1 ether}(0, referrer, block.timestamp + 1 hours);
        uint256 beforeRaised = curve.netEthRaised();
        uint256 sellAmount = bought / 2;
        vm.startPrank(buyer);
        token.approve(address(curve), sellAmount);
        uint256 ethOut = curve.sell(sellAmount, 0, referrer, block.timestamp + 1 hours);
        vm.stopPrank();

        assertGt(ethOut, 0);
        assertLt(curve.netEthRaised(), beforeRaised);
        assertEq(curve.soldTokens(), bought - sellAmount);
    }

    function testMaximumGrossCompletesCurveWithoutOneWeiDeadZone() external {
        (,, uint256 maximumGross) = curve.quoteBuy(1 wei);
        assertGt(maximumGross, 0);
        vm.deal(buyer, maximumGross);
        vm.prank(buyer);
        curve.buy{value: maximumGross}(0, address(0), block.timestamp + 1 hours);
        assertEq(uint256(curve.state()), uint256(RpillBondingCurve.State.Migrating));
    }

    function testCannotOverpayFinalCurveSegment() external {
        (,, uint256 maximumGross) = curve.quoteBuy(1 wei);
        vm.deal(buyer, maximumGross + 1);
        vm.prank(buyer);
        vm.expectRevert(RpillBondingCurve.InsufficientCurveLiquidity.selector);
        curve.buy{value: maximumGross + 1}(0, address(0), block.timestamp + 1 hours);
    }

    function testMigrationUsesFactorySelectedMigratorAndReservedLiquidity() external {
        (,, uint256 maximumGross) = curve.quoteBuy(1 wei);
        vm.deal(buyer, maximumGross);
        vm.prank(buyer);
        curve.buy{value: maximumGross}(0, address(0), block.timestamp + 1 hours);

        uint256 expectedEth = curve.netEthRaised();
        uint256 expectedTokens = curve.dexLiquidityReserve();
        curve.migrate();

        assertEq(uint256(curve.state()), uint256(RpillBondingCurve.State.Dex));
        assertEq(curve.netEthRaised(), 0);
        assertEq(migrator.lastEthAmount(), expectedEth);
        assertEq(migrator.lastTokenAmount(), expectedTokens);
        assertEq(migrator.lastLockDuration(), 365 days);
    }

    function testMigrationCannotExecuteTwice() external {
        (,, uint256 maximumGross) = curve.quoteBuy(1 wei);
        vm.deal(buyer, maximumGross);
        vm.prank(buyer);
        curve.buy{value: maximumGross}(0, address(0), block.timestamp + 1 hours);

        curve.migrate();
        vm.expectRevert(RpillBondingCurve.NotGraduated.selector);
        curve.migrate();
    }

    function testExpiredBuyDeadlineReverts() external {
        vm.warp(1000);
        vm.prank(buyer);
        vm.expectRevert(RpillBondingCurve.DeadlineExpired.selector);
        curve.buy{value: 1 ether}(0, address(0), 999);
    }

    function testDirectEthTransferReverts() external {
        vm.deal(buyer, 1 ether);
        vm.prank(buyer);
        (bool ok,) = address(curve).call{value: 1 wei}("");
        assertFalse(ok);
    }

    function testFeeLiabilityAndReserveRemainSolvent() external {
        vm.prank(buyer);
        curve.buy{value: 1 ether}(0, referrer, block.timestamp + 1 hours);
        assertTrue(curve.isSolvent());
        assertEq(curve.unaccountedEth(), 0);
        assertEq(curve.totalFeeLiability(), 0.012 ether);

        vm.prank(treasury);
        curve.claimFees();
        assertTrue(curve.isSolvent());
    }

    function testFuzzQuoteBuyMonotonic(uint96 aRaw, uint96 bRaw) external view {
        uint256 a = bound(uint256(aRaw), 1e9, 1e17);
        uint256 b = bound(uint256(bRaw), a, 2e17);
        (uint256 outA,,) = curve.quoteBuy(a);
        (uint256 outB,,) = curve.quoteBuy(b);
        assertGe(outB, outA);
    }
}
