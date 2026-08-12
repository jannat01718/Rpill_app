// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {StdInvariant} from "forge-std/StdInvariant.sol";
import {RpillLaunchFactory} from "../src/RpillLaunchFactory.sol";
import {RpillBondingCurve} from "../src/RpillBondingCurve.sol";
import {RpillToken} from "../src/RpillToken.sol";
import {MockPriceOracle} from "../src/mocks/MockPriceOracle.sol";
import {MockDexMigrator} from "../src/mocks/MockDexMigrator.sol";

contract CurveHandler is Test {
    RpillBondingCurve public immutable curve;
    RpillToken public immutable token;

    constructor(RpillBondingCurve curve_) {
        curve = curve_;
        token = RpillToken(address(curve_.token()));
    }

    receive() external payable {}

    function buy(uint96 rawGross) external {
        if (uint256(curve.state()) != uint256(RpillBondingCurve.State.Curve)) return;
        (,, uint256 maxGross) = curve.quoteBuy(1 wei);
        if (maxGross == 0) return;
        uint256 gross = bound(uint256(rawGross), 1, maxGross);
        vm.deal(address(this), address(this).balance + gross);
        try curve.buy{value: gross}(0, address(0), block.timestamp + 1 hours) {} catch {}
    }

    function sell(uint96 rawAmount) external {
        if (uint256(curve.state()) != uint256(RpillBondingCurve.State.Curve)) return;
        uint256 bal = token.balanceOf(address(this));
        if (bal == 0) return;
        uint256 amount = bound(uint256(rawAmount), 1, bal);
        token.approve(address(curve), amount);
        try curve.sell(amount, 0, address(0), block.timestamp + 1 hours) {} catch {}
    }
}

contract RpillBondingCurveInvariantTest is StdInvariant, Test {
    RpillBondingCurve curve;
    RpillToken token;
    CurveHandler handler;

    function setUp() external {
        address owner = makeAddr("invOwner");
        address treasury = makeAddr("invTreasury");
        address community = makeAddr("invCommunity");
        address creator = makeAddr("invCreator");
        MockPriceOracle oracle = new MockPriceOracle(1_875 ether);
        MockDexMigrator migrator = new MockDexMigrator(makeAddr("invPair"));
        RpillLaunchFactory factory =
            new RpillLaunchFactory(owner, treasury, community, address(oracle), address(migrator));
        vm.deal(creator, 10 ether);
        uint256 fee = factory.creationFeeWei(RpillLaunchFactory.LaunchMode.Fair);
        vm.prank(creator);
        (, address tokenAddress, address curveAddress,) =
            factory.createLaunch{value: fee}("Invariant Token", "INVT", RpillLaunchFactory.LaunchMode.Fair, 0, 0, false);
        token = RpillToken(tokenAddress);
        curve = RpillBondingCurve(payable(curveAddress));
        handler = new CurveHandler(curve);
        targetContract(address(handler));
    }

    function invariantSoldNeverExceedsCurveInventory() external view {
        assertLe(curve.soldTokens(), curve.curveInventory());
    }

    function invariantCurveTokenAccountingMatchesSoldAmount() external view {
        uint256 expected = curve.curveInventory() + curve.dexLiquidityReserve() - curve.soldTokens();
        assertEq(token.balanceOf(address(curve)), expected);
    }

    function invariantEthAccountingRemainsSolvent() external view {
        assertTrue(curve.isSolvent());
        assertGe(address(curve).balance, curve.netEthRaised() + curve.totalFeeLiability());
    }

    function invariantFeeCreditsEqualTotalLiability() external view {
        uint256 credits = curve.feeCredit(curve.treasury()) + curve.feeCredit(curve.communityCampaign())
            + curve.feeCredit(curve.creator());
        assertEq(credits, curve.totalFeeLiability());
    }

    function invariantVirtualReservesStayInsideConfiguredBounds() external view {
        assertGe(curve.currentVirtualTokenReserve(), curve.virtualTokenEnd());
        assertLe(curve.currentVirtualTokenReserve(), curve.virtualTokenStart());
        assertGe(curve.currentVirtualEthReserve(), curve.virtualEthStart());
        assertLe(curve.currentVirtualEthReserve(), curve.virtualEthEnd());
    }
}
