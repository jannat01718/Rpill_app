// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {RpillToken} from "../src/RpillToken.sol";

contract RpillTokenTest is Test {
    function testFixedSupplyAndRecipient() external {
        address recipient = makeAddr("recipient");
        RpillToken token = new RpillToken("Rpill Test", "RPT", recipient);
        assertEq(token.totalSupply(), 1_000_000_000 ether);
        assertEq(token.balanceOf(recipient), 1_000_000_000 ether);
        assertEq(token.decimals(), 18);
    }

    function testZeroRecipientReverts() external {
        vm.expectRevert(RpillToken.InvalidRecipient.selector);
        new RpillToken("Rpill Test", "RPT", address(0));
    }
}
