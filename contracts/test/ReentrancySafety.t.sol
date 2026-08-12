// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {RpillLaunchFactory} from "../src/RpillLaunchFactory.sol";
import {RpillBondingCurve} from "../src/RpillBondingCurve.sol";
import {MockPriceOracle} from "../src/mocks/MockPriceOracle.sol";
import {MockDexMigrator} from "../src/mocks/MockDexMigrator.sol";

contract ReentrantFeeRecipient {
    RpillBondingCurve public curve;
    bool public attempted;
    bool public reentered;

    function setCurve(RpillBondingCurve curve_) external {
        curve = curve_;
    }

    function claim() external {
        curve.claimFees();
    }

    receive() external payable {
        if (!attempted) {
            attempted = true;
            (reentered,) = address(curve).call(abi.encodeWithSelector(RpillBondingCurve.claimFees.selector));
        }
    }
}

contract ReentrancySafetyTest is Test {
    function testFeeClaimCannotReenter() external {
        address owner = makeAddr("reOwner");
        address treasury = makeAddr("reTreasury");
        address creator = makeAddr("reCreator");
        address buyer = makeAddr("reBuyer");
        ReentrantFeeRecipient recipient = new ReentrantFeeRecipient();
        MockPriceOracle oracle = new MockPriceOracle(1_875 ether);
        MockDexMigrator migrator = new MockDexMigrator(makeAddr("rePair"));
        RpillLaunchFactory factory =
            new RpillLaunchFactory(owner, treasury, address(recipient), address(oracle), address(migrator));
        vm.deal(creator, 10 ether);
        vm.deal(buyer, 10 ether);
        uint256 fee = factory.creationFeeWei(RpillLaunchFactory.LaunchMode.Fair);
        vm.prank(creator);
        (,, address curveAddress,) =
            factory.createLaunch{value: fee}("Reentry Token", "RENT", RpillLaunchFactory.LaunchMode.Fair, 0, 0, false);
        RpillBondingCurve curve = RpillBondingCurve(payable(curveAddress));
        recipient.setCurve(curve);

        vm.prank(buyer);
        curve.buy{value: 1 ether}(0, address(0), block.timestamp + 1 hours);
        assertGt(curve.feeCredit(address(recipient)), 0);

        recipient.claim();
        assertTrue(recipient.attempted());
        assertFalse(recipient.reentered());
        assertEq(curve.feeCredit(address(recipient)), 0);
        assertTrue(curve.isSolvent());
    }
}
