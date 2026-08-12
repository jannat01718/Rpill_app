// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {Math} from "@openzeppelin/contracts/utils/math/Math.sol";
import {IRpillDexMigrator} from "../interfaces/IRpillDexMigrator.sol";
import {IWETH9} from "../interfaces/dex/IWETH9.sol";
import {IUniswapV3PoolMinimal} from "../interfaces/dex/IUniswapV3PoolMinimal.sol";
import {INonfungiblePositionManagerMinimal} from "../interfaces/dex/INonfungiblePositionManagerMinimal.sol";
import {RpillV3PositionLocker} from "./RpillV3PositionLocker.sol";

/// @notice Production DEX adapter that migrates graduated TOKEN/ETH reserves into a locked Uniswap v3 position.
/// @dev The adapter is deliberately isolated behind IRpillDexMigrator so the factory can choose another DEX for future launches.
contract RpillUniswapV3Migrator is IRpillDexMigrator, ReentrancyGuard {
    using SafeERC20 for IERC20;

    uint256 internal constant BPS = 10_000;
    int24 internal constant MIN_TICK = -887272;
    int24 internal constant MAX_TICK = 887272;

    error InvalidAddress();
    error InvalidContract();
    error InvalidAmount();
    error InvalidValue();
    error InvalidFeeTier();
    error InvalidTolerance();
    error InvalidPool();
    error PriceDeviationExceeded(uint160 expected, uint160 actual);
    error ExcessiveUnusedAssets();

    INonfungiblePositionManagerMinimal public immutable positionManager;
    IWETH9 public immutable weth;
    RpillV3PositionLocker public immutable locker;
    address public immutable liquidityBeneficiary;
    uint24 public immutable feeTier;
    int24 public immutable tickSpacing;
    uint16 public immutable maxSqrtPriceDeviationBps;
    uint16 public immutable maxUnusedBps;

    event LiquidityMigrated(
        address indexed caller,
        address indexed token,
        address indexed pool,
        uint256 tokenId,
        uint256 tokenUsed,
        uint256 wethUsed,
        uint64 unlockAt
    );
    event MigrationDust(address indexed token, uint256 tokenDust, uint256 wethDust, address indexed beneficiary);

    constructor(
        address positionManager_,
        address weth_,
        address liquidityBeneficiary_,
        uint24 feeTier_,
        uint16 maxSqrtPriceDeviationBps_,
        uint16 maxUnusedBps_
    ) {
        if (positionManager_ == address(0) || weth_ == address(0) || liquidityBeneficiary_ == address(0)) {
            revert InvalidAddress();
        }
        if (positionManager_.code.length == 0 || weth_.code.length == 0) revert InvalidContract();
        if (maxSqrtPriceDeviationBps_ > 500 || maxUnusedBps_ > 100) revert InvalidTolerance();

        int24 spacing = _spacingForFee(feeTier_);
        positionManager = INonfungiblePositionManagerMinimal(positionManager_);
        weth = IWETH9(weth_);
        liquidityBeneficiary = liquidityBeneficiary_;
        feeTier = feeTier_;
        tickSpacing = spacing;
        maxSqrtPriceDeviationBps = maxSqrtPriceDeviationBps_;
        maxUnusedBps = maxUnusedBps_;
        locker = new RpillV3PositionLocker(address(this), positionManager_, liquidityBeneficiary_);
    }

    function migrate(address token, uint256 tokenAmount, uint256 ethAmount, uint256 liquidityLockDuration)
        external
        payable
        override
        nonReentrant
        returns (address pair, uint256 liquidityPositionId)
    {
        if (token == address(0) || token == address(weth)) revert InvalidAddress();
        if (token.code.length == 0) revert InvalidContract();
        if (tokenAmount == 0 || ethAmount == 0 || liquidityLockDuration == 0) revert InvalidAmount();
        if (msg.value != ethAmount) revert InvalidValue();

        IERC20(token).safeTransferFrom(msg.sender, address(this), tokenAmount);
        weth.deposit{value: ethAmount}();

        (address token0, address token1, uint256 amount0Desired, uint256 amount1Desired) = token < address(weth)
            ? (token, address(weth), tokenAmount, ethAmount)
            : (address(weth), token, ethAmount, tokenAmount);

        uint160 expectedSqrtPriceX96 = _encodeSqrtRatioX96(amount1Desired, amount0Desired);
        pair = positionManager.createAndInitializePoolIfNecessary(token0, token1, feeTier, expectedSqrtPriceX96);
        if (pair == address(0) || pair.code.length == 0) revert InvalidPool();
        _validatePoolPrice(pair, expectedSqrtPriceX96);

        IERC20(token0).forceApprove(address(positionManager), amount0Desired);
        IERC20(token1).forceApprove(address(positionManager), amount1Desired);

        uint256 amount0Min = Math.mulDiv(amount0Desired, BPS - maxUnusedBps, BPS);
        uint256 amount1Min = Math.mulDiv(amount1Desired, BPS - maxUnusedBps, BPS);
        int24 lower = (MIN_TICK / tickSpacing) * tickSpacing;
        int24 upper = (MAX_TICK / tickSpacing) * tickSpacing;

        uint256 amount0Used;
        uint256 amount1Used;
        (liquidityPositionId,, amount0Used, amount1Used) = positionManager.mint(
            INonfungiblePositionManagerMinimal.MintParams({
                token0: token0,
                token1: token1,
                fee: feeTier,
                tickLower: lower,
                tickUpper: upper,
                amount0Desired: amount0Desired,
                amount1Desired: amount1Desired,
                amount0Min: amount0Min,
                amount1Min: amount1Min,
                recipient: address(locker),
                deadline: block.timestamp
            })
        );

        IERC20(token0).forceApprove(address(positionManager), 0);
        IERC20(token1).forceApprove(address(positionManager), 0);

        if (amount0Used < amount0Min || amount1Used < amount1Min) revert ExcessiveUnusedAssets();
        uint256 amount0Dust = amount0Desired - amount0Used;
        uint256 amount1Dust = amount1Desired - amount1Used;
        uint256 tokenUsed;
        uint256 wethUsed;
        uint256 tokenDust;
        uint256 wethDust;
        if (token0 == token) {
            tokenUsed = amount0Used;
            wethUsed = amount1Used;
            tokenDust = amount0Dust;
            wethDust = amount1Dust;
        } else {
            tokenUsed = amount1Used;
            wethUsed = amount0Used;
            tokenDust = amount1Dust;
            wethDust = amount0Dust;
        }

        if (tokenDust != 0) IERC20(token).safeTransfer(liquidityBeneficiary, tokenDust);
        if (wethDust != 0) IERC20(address(weth)).safeTransfer(liquidityBeneficiary, wethDust);
        if (tokenDust != 0 || wethDust != 0) emit MigrationDust(token, tokenDust, wethDust, liquidityBeneficiary);

        locker.registerLock(liquidityPositionId, liquidityLockDuration);
        uint64 unlock = locker.unlockAt(liquidityPositionId);
        emit LiquidityMigrated(msg.sender, token, pair, liquidityPositionId, tokenUsed, wethUsed, unlock);
    }

    function _validatePoolPrice(address pool, uint160 expected) internal view {
        (uint160 actual,,,,,,) = IUniswapV3PoolMinimal(pool).slot0();
        if (actual == 0) revert InvalidPool();
        uint256 diff = actual > expected ? uint256(actual - expected) : uint256(expected - actual);
        if (Math.mulDiv(diff, BPS, expected) > maxSqrtPriceDeviationBps) {
            revert PriceDeviationExceeded(expected, actual);
        }
    }

    function _encodeSqrtRatioX96(uint256 amount1, uint256 amount0) internal pure returns (uint160) {
        if (amount0 == 0 || amount1 == 0) revert InvalidAmount();
        uint256 ratioX192 = Math.mulDiv(amount1, uint256(1) << 192, amount0);
        uint256 sqrtRatio = Math.sqrt(ratioX192);
        if (sqrtRatio == 0 || sqrtRatio > type(uint160).max) revert InvalidPool();
        return uint160(sqrtRatio);
    }

    function _spacingForFee(uint24 fee) internal pure returns (int24) {
        if (fee == 100) return 1;
        if (fee == 500) return 10;
        if (fee == 3000) return 60;
        if (fee == 10_000) return 200;
        revert InvalidFeeTier();
    }
}
