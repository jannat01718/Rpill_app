// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {RpillToken} from "../src/RpillToken.sol";
import {RpillUniswapV3Migrator} from "../src/dex/RpillUniswapV3Migrator.sol";
import {RpillV3PositionLocker} from "../src/dex/RpillV3PositionLocker.sol";
import {MockWETH9} from "../src/mocks/dex/MockWETH9.sol";
import {MockNonfungiblePositionManager} from "../src/mocks/dex/MockNonfungiblePositionManager.sol";
import {MockUniswapV3Pool} from "../src/mocks/dex/MockUniswapV3Pool.sol";

contract RpillUniswapV3MigratorTest is Test {
    address beneficiary = makeAddr("liquidityBeneficiary");
    MockWETH9 weth;
    MockNonfungiblePositionManager manager;
    RpillUniswapV3Migrator migrator;
    RpillToken token;

    function setUp() external {
        weth = new MockWETH9();
        manager = new MockNonfungiblePositionManager();
        migrator = new RpillUniswapV3Migrator(address(manager), address(weth), beneficiary, 3000, 50, 10);
        token = new RpillToken("Migration Token", "MIG", address(this));
        vm.deal(address(this), 100 ether);
    }

    function testMigrationCreatesPoolAndLocksPosition() external {
        uint256 tokenAmount = 140_625_000 ether;
        uint256 ethAmount = 3 ether;
        token.approve(address(migrator), tokenAmount);

        (address pool, uint256 tokenId) =
            migrator.migrate{value: ethAmount}(address(token), tokenAmount, ethAmount, 365 days);

        assertTrue(pool.code.length > 0);
        RpillV3PositionLocker locker = migrator.locker();
        assertEq(manager.ownerOf(tokenId), address(locker));
        assertEq(locker.beneficiary(), beneficiary);
        assertEq(locker.unlockAt(tokenId), uint64(block.timestamp + 365 days));
        assertEq(token.balanceOf(address(manager)), tokenAmount);
        assertEq(weth.balanceOf(address(manager)), ethAmount);
    }

    function testPositionCannotReleaseEarlyThenReleasesAfterLock() external {
        uint256 tokenAmount = 1_000_000 ether;
        uint256 ethAmount = 1 ether;
        token.approve(address(migrator), tokenAmount);
        (, uint256 tokenId) = migrator.migrate{value: ethAmount}(address(token), tokenAmount, ethAmount, 365 days);
        RpillV3PositionLocker locker = migrator.locker();

        vm.expectRevert();
        locker.release(tokenId);
        vm.warp(block.timestamp + 365 days);
        locker.release(tokenId);
        assertEq(manager.ownerOf(tokenId), beneficiary);
        assertEq(locker.unlockAt(tokenId), 0);
    }

    function testMigrationRejectsValueMismatch() external {
        uint256 tokenAmount = 1_000_000 ether;
        token.approve(address(migrator), tokenAmount);
        vm.expectRevert(RpillUniswapV3Migrator.InvalidValue.selector);
        migrator.migrate{value: 1 ether}(address(token), tokenAmount, 2 ether, 365 days);
    }

    function testPreinitializedPoolOutsideToleranceReverts() external {
        uint256 tokenAmount = 1_000_000 ether;
        uint256 ethAmount = 1 ether;
        address token0 = address(token) < address(weth) ? address(token) : address(weth);
        address token1 = address(token) < address(weth) ? address(weth) : address(token);
        manager.createAndInitializePoolIfNecessary(token0, token1, 3000, 1);

        token.approve(address(migrator), tokenAmount);
        vm.expectRevert();
        migrator.migrate{value: ethAmount}(address(token), tokenAmount, ethAmount, 365 days);
    }

    function testBoundedMigrationDustGoesToBeneficiary() external {
        manager.setUseBps(9_995);
        uint256 tokenAmount = 1_000_000 ether;
        uint256 ethAmount = 1 ether;
        token.approve(address(migrator), tokenAmount);
        migrator.migrate{value: ethAmount}(address(token), tokenAmount, ethAmount, 365 days);
        assertGt(token.balanceOf(beneficiary), 0);
        assertGt(weth.balanceOf(beneficiary), 0);
    }
}
