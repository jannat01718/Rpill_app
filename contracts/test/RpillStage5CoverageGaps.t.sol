// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {RpillLaunchFactory} from "../src/RpillLaunchFactory.sol";
import {RpillBondingCurve} from "../src/RpillBondingCurve.sol";
import {RpillToken} from "../src/RpillToken.sol";
import {CreatorVestingVault} from "../src/CreatorVestingVault.sol";
import {ChainlinkEthUsdOracle} from "../src/oracles/ChainlinkEthUsdOracle.sol";
import {IRpillDexMigrator} from "../src/interfaces/IRpillDexMigrator.sol";
import {MockPriceOracle} from "../src/mocks/MockPriceOracle.sol";
import {MockDexMigrator} from "../src/mocks/MockDexMigrator.sol";
import {MockAggregatorV3} from "../src/mocks/MockAggregatorV3.sol";

contract FlakyDexMigrator is IRpillDexMigrator {
    bool public shouldFail = true;
    address public immutable pair;
    uint256 public calls;

    constructor(address pair_) {
        pair = pair_;
    }

    function setShouldFail(bool value) external {
        shouldFail = value;
    }

    function migrate(address, uint256, uint256 ethAmount, uint256)
        external
        payable
        returns (address pairAddress, uint256 liquidityPositionId)
    {
        calls++;
        require(msg.value == ethAmount, "VALUE");
        require(!shouldFail, "MIGRATION_FAIL");
        return (pair, calls);
    }
}

contract RejectEther {
    receive() external payable {
        revert("NO_ETH");
    }
}

contract RefundRejectingCreator {
    receive() external payable {
        revert("NO_REFUND");
    }

    function createWithOverpayment(RpillLaunchFactory factory, uint256 value)
        external
        payable
        returns (uint256, address, address, address)
    {
        return factory.createLaunch{value: value}(
            "Refund Reject", "RREJ", RpillLaunchFactory.LaunchMode.Fair, 0, 0, false
        );
    }
}

contract RpillStage5CoverageGapsTest is Test {
    address owner = makeAddr("s5Owner");
    address treasury = makeAddr("s5Treasury");
    address community = makeAddr("s5Community");
    address creator = makeAddr("s5Creator");
    address buyer = makeAddr("s5Buyer");
    address referrer = makeAddr("s5Referrer");

    RpillLaunchFactory factory;
    RpillBondingCurve curve;
    RpillToken token;
    MockDexMigrator migrator;

    function setUp() external {
        MockPriceOracle oracle = new MockPriceOracle(1_875 ether);
        migrator = new MockDexMigrator(makeAddr("s5Pair"));
        factory = new RpillLaunchFactory(owner, treasury, community, address(oracle), address(migrator));
        vm.deal(creator, 100 ether);
        vm.deal(buyer, 100 ether);
        uint256 fee = factory.creationFeeWei(RpillLaunchFactory.LaunchMode.Fair);
        vm.prank(creator);
        (, address tokenAddress, address curveAddress,) =
            factory.createLaunch{value: fee}("Stage Five", "STG5", RpillLaunchFactory.LaunchMode.Fair, 0, 0, false);
        token = RpillToken(tokenAddress);
        curve = RpillBondingCurve(payable(curveAddress));
    }

    function testBuyRejectsZeroExpiredAndSlippage() external {
        vm.startPrank(buyer);
        vm.expectRevert(RpillBondingCurve.InvalidAmount.selector);
        curve.buy{value: 0}(0, address(0), block.timestamp + 1 hours);

        vm.expectRevert(RpillBondingCurve.DeadlineExpired.selector);
        curve.buy{value: 0.1 ether}(0, address(0), block.timestamp - 1);

        (uint256 quoted,,) = curve.quoteBuy(0.1 ether);
        vm.expectRevert(RpillBondingCurve.SlippageExceeded.selector);
        curve.buy{value: 0.1 ether}(quoted + 1, address(0), block.timestamp + 1 hours);
        vm.stopPrank();
    }

    function testSellRejectsZeroTooMuchExpiredAndSlippage() external {
        vm.prank(buyer);
        uint256 bought = curve.buy{value: 1 ether}(0, address(0), block.timestamp + 1 hours);

        vm.startPrank(buyer);
        vm.expectRevert(RpillBondingCurve.InvalidAmount.selector);
        curve.sell(0, 0, address(0), block.timestamp + 1 hours);

        vm.expectRevert(RpillBondingCurve.DeadlineExpired.selector);
        curve.sell(1, 0, address(0), block.timestamp - 1);

        vm.expectRevert(RpillBondingCurve.InsufficientCurveLiquidity.selector);
        curve.sell(bought + 1, 0, address(0), type(uint256).max);

        uint256 sellAmount = bought / 2;
        token.approve(address(curve), sellAmount);
        (, uint256 quotedNet) = curve.quoteSell(sellAmount);
        vm.expectRevert(RpillBondingCurve.SlippageExceeded.selector);
        curve.sell(sellAmount, quotedNet + 1, address(0), type(uint256).max);
        vm.stopPrank();
    }

    function testFeeClaimPaysExactCreditAndReducesLiability() external {
        vm.prank(buyer);
        curve.buy{value: 1 ether}(0, referrer, block.timestamp + 1 hours);

        uint256 credit = curve.feeCredit(treasury);
        uint256 liabilityBefore = curve.totalFeeLiability();
        uint256 balanceBefore = treasury.balance;
        assertGt(credit, 0);

        vm.prank(treasury);
        uint256 claimed = curve.claimFees();

        assertEq(claimed, credit);
        assertEq(treasury.balance, balanceBefore + credit);
        assertEq(curve.feeCredit(treasury), 0);
        assertEq(curve.totalFeeLiability(), liabilityBefore - credit);
        assertTrue(curve.isSolvent());
    }

    function testSelfReferralRedirectsReferralShareToCommunity() external {
        vm.prank(buyer);
        curve.buy{value: 1 ether}(0, buyer, block.timestamp + 1 hours);
        assertEq(curve.feeCredit(buyer), 0);
        assertEq(curve.feeCredit(community), 0.003 ether);
    }

    function testBuyAndSellCloseAfterGraduation() external {
        (,, uint256 maximumGross) = curve.quoteBuy(1 wei);
        vm.deal(buyer, maximumGross + 1 ether);
        vm.prank(buyer);
        curve.buy{value: maximumGross}(0, address(0), type(uint256).max);
        assertEq(uint256(curve.state()), uint256(RpillBondingCurve.State.Migrating));

        vm.startPrank(buyer);
        vm.expectRevert(RpillBondingCurve.CurveClosed.selector);
        curve.buy{value: 1 wei}(0, address(0), type(uint256).max);
        token.approve(address(curve), 1);
        vm.expectRevert(RpillBondingCurve.CurveClosed.selector);
        curve.sell(1, 0, address(0), type(uint256).max);
        vm.stopPrank();
    }

    function testMaxWalletEnforcedThenExpires() external {
        uint256 creatorFee = factory.creationFeeWei(RpillLaunchFactory.LaunchMode.Creator);
        vm.prank(creator);
        (,, address protectedCurveAddress,) = factory.createLaunch{value: creatorFee}(
            "Protected", "PROT", RpillLaunchFactory.LaunchMode.Creator, 0, 0, true
        );
        RpillBondingCurve protectedCurve = RpillBondingCurve(payable(protectedCurveAddress));

        uint256 gross = 1e12;
        for (uint256 i; i < 80; ++i) {
            (uint256 out,, uint256 maxGross) = protectedCurve.quoteBuy(gross);
            if (out > 10_000_000 ether) break;
            if (gross >= maxGross / 2) {
                gross = maxGross;
                break;
            }
            gross *= 2;
        }
        (uint256 expectedOut,,) = protectedCurve.quoteBuy(gross);
        assertGt(expectedOut, 10_000_000 ether);

        vm.deal(buyer, gross * 2);
        vm.prank(buyer);
        vm.expectRevert(RpillBondingCurve.MaxWalletExceeded.selector);
        protectedCurve.buy{value: gross}(0, address(0), type(uint256).max);

        vm.warp(uint256(protectedCurve.launchTimestamp()) + 24 hours);
        vm.prank(buyer);
        uint256 actualOut = protectedCurve.buy{value: gross}(0, address(0), type(uint256).max);
        assertGt(actualOut, 10_000_000 ether);
    }

    function testMigrationFailureIsAtomicAndRetryable() external {
        MockPriceOracle oracle = new MockPriceOracle(1_875 ether);
        FlakyDexMigrator flaky = new FlakyDexMigrator(makeAddr("flakyPair"));
        RpillLaunchFactory retryFactory =
            new RpillLaunchFactory(owner, treasury, community, address(oracle), address(flaky));
        uint256 fee = retryFactory.creationFeeWei(RpillLaunchFactory.LaunchMode.Fair);
        vm.prank(creator);
        (,, address retryCurveAddress,) = retryFactory.createLaunch{value: fee}(
            "Retry Token", "RTRY", RpillLaunchFactory.LaunchMode.Fair, 0, 0, false
        );
        RpillBondingCurve retryCurve = RpillBondingCurve(payable(retryCurveAddress));
        (,, uint256 maximumGross) = retryCurve.quoteBuy(1 wei);
        vm.deal(buyer, maximumGross);
        vm.prank(buyer);
        retryCurve.buy{value: maximumGross}(0, address(0), block.timestamp + 1 hours);

        uint256 raised = retryCurve.netEthRaised();
        vm.expectRevert(bytes("MIGRATION_FAIL"));
        retryCurve.migrate();
        assertEq(uint256(retryCurve.state()), uint256(RpillBondingCurve.State.Migrating));
        assertEq(retryCurve.netEthRaised(), raised);

        flaky.setShouldFail(false);
        retryCurve.migrate();
        assertEq(uint256(retryCurve.state()), uint256(RpillBondingCurve.State.Dex));
        assertEq(retryCurve.netEthRaised(), 0);
    }

    function testFactoryRejectsUnderpaymentAndRefundFailureAtomically() external {
        uint256 fee = factory.creationFeeWei(RpillLaunchFactory.LaunchMode.Fair);
        vm.prank(creator);
        vm.expectRevert(RpillLaunchFactory.InsufficientCreationFee.selector);
        factory.createLaunch{value: fee - 1}("Underpaid", "UNDR", RpillLaunchFactory.LaunchMode.Fair, 0, 0, false);

        RefundRejectingCreator rejectingCreator = new RefundRejectingCreator();
        vm.deal(address(rejectingCreator), fee + 1);
        uint256 countBefore = factory.launchCount();
        vm.expectRevert(RpillLaunchFactory.RefundFailed.selector);
        rejectingCreator.createWithOverpayment{value: fee + 1}(factory, fee + 1);
        assertEq(factory.launchCount(), countBefore);
        assertFalse(factory.usedSymbolHash(keccak256(bytes("RREJ"))));
    }

    function testFactoryFeeTransferFailureIsAtomic() external {
        MockPriceOracle oracle = new MockPriceOracle(1_875 ether);
        RejectEther rejectingTreasury = new RejectEther();
        RpillLaunchFactory badFactory =
            new RpillLaunchFactory(owner, address(rejectingTreasury), community, address(oracle), address(migrator));
        uint256 fee = badFactory.creationFeeWei(RpillLaunchFactory.LaunchMode.Fair);
        vm.prank(creator);
        vm.expectRevert(RpillLaunchFactory.FeeTransferFailed.selector);
        badFactory.createLaunch{value: fee}("Fee Fail", "FFAI", RpillLaunchFactory.LaunchMode.Fair, 0, 0, false);
        assertEq(badFactory.launchCount(), 0);
        assertFalse(badFactory.usedSymbolHash(keccak256(bytes("FFAI"))));
    }
}

contract RpillStage5ConstructorAndOracleGapsTest is Test {
    function testVestingRejectsInvalidConstructorInputsAndEmptyRelease() external {
        RpillToken token = new RpillToken("Vesting", "VEST", address(this));
        address beneficiary = makeAddr("vestBeneficiary");

        vm.expectRevert(CreatorVestingVault.InvalidAddress.selector);
        new CreatorVestingVault(address(0), beneficiary, uint64(block.timestamp), 60 days, 1 ether);
        vm.expectRevert(CreatorVestingVault.InvalidAddress.selector);
        new CreatorVestingVault(address(token), address(0), uint64(block.timestamp), 60 days, 1 ether);
        vm.expectRevert(CreatorVestingVault.InvalidSchedule.selector);
        new CreatorVestingVault(address(token), beneficiary, uint64(block.timestamp), 0, 1 ether);
        vm.expectRevert(CreatorVestingVault.InvalidSchedule.selector);
        new CreatorVestingVault(address(token), beneficiary, uint64(block.timestamp), 60 days, 0);

        CreatorVestingVault vault =
            new CreatorVestingVault(address(token), beneficiary, uint64(block.timestamp), 60 days, 1 ether);
        token.transfer(address(vault), 1 ether);
        vm.expectRevert(CreatorVestingVault.NothingToRelease.selector);
        vault.release();
    }

    function testOracleRejectsInvalidConstructorAndFutureTimestamp() external {
        vm.expectRevert(ChainlinkEthUsdOracle.InvalidFeed.selector);
        new ChainlinkEthUsdOracle(address(0), 1 hours);

        MockAggregatorV3 feed = new MockAggregatorV3(8, 1875_00000000);
        vm.expectRevert(ChainlinkEthUsdOracle.InvalidMaxAge.selector);
        new ChainlinkEthUsdOracle(address(feed), 0);

        MockAggregatorV3 tooManyDecimals = new MockAggregatorV3(19, 1875_00000000);
        vm.expectRevert(ChainlinkEthUsdOracle.InvalidDecimals.selector);
        new ChainlinkEthUsdOracle(address(tooManyDecimals), 1 hours);

        ChainlinkEthUsdOracle oracle = new ChainlinkEthUsdOracle(address(feed), 1 hours);
        vm.warp(1_000_000);
        feed.setRound(2, 1875_00000000, block.timestamp + 1, 2);
        vm.expectRevert(ChainlinkEthUsdOracle.StalePrice.selector);
        oracle.ethUsdPriceE18();
    }
}
