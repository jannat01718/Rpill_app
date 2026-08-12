// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {RpillToken} from "../src/RpillToken.sol";
import {CreatorVestingVault} from "../src/CreatorVestingVault.sol";

contract CreatorVestingVaultTest is Test {
    RpillToken token;
    CreatorVestingVault vault;
    address beneficiary;
    uint64 start;
    uint256 allocation = 1_600_000 ether;

    function setUp() external {
        beneficiary = makeAddr("beneficiary");
        token = new RpillToken("Rpill Test", "RPT", address(this));
        start = uint64(block.timestamp);
        vault = new CreatorVestingVault(address(token), beneficiary, start, 60 days, allocation);
        token.transfer(address(vault), allocation);
    }

    function testLinearVesting() external {
        assertEq(vault.vestedAmount(start), 0);
        assertEq(vault.vestedAmount(start + 30 days), allocation / 2);
        assertEq(vault.vestedAmount(start + 60 days), allocation);
        assertEq(vault.vestedAmount(start + 90 days), allocation);
    }

    function testReleaseAtHalfAndEnd() external {
        vm.warp(uint256(start) + 30 days);
        uint256 half = vault.release();
        assertEq(half, allocation / 2);
        assertEq(token.balanceOf(beneficiary), allocation / 2);

        vm.warp(uint256(start) + 60 days);
        uint256 rest = vault.release();
        assertEq(rest, allocation / 2);
        assertEq(token.balanceOf(beneficiary), allocation);
    }
}
