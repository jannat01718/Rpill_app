// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {Math} from "@openzeppelin/contracts/utils/math/Math.sol";
import {RpillEconomics} from "./libraries/RpillEconomics.sol";
import {IRpillDexMigrator} from "./interfaces/IRpillDexMigrator.sol";
import {IRpillTradingGuard} from "./interfaces/IRpillTradingGuard.sol";

/// @notice Per-token virtual-reserve constant-product bonding curve.
/// @dev Fees are accrued outside curve reserves. DEX migration uses an immutable factory-selected adapter.
contract RpillBondingCurve is ReentrancyGuard {
    using SafeERC20 for IERC20;

    enum State {
        Curve,
        Migrating,
        Dex
    }

    error InvalidAddress();
    error InvalidContract();
    error InvalidConfiguration();
    error CurveClosed();
    error SlippageExceeded();
    error MaxWalletExceeded();
    error InsufficientCurveLiquidity();
    error NothingToClaim();
    error NotGraduated();
    error InvalidAmount();
    error DeadlineExpired();
    error DirectEthNotAccepted();
    error TradingPaused();

    IERC20 public immutable token;
    address public immutable creator;
    address public immutable treasury;
    address public immutable communityCampaign;
    IRpillDexMigrator public immutable migrator;
    IRpillTradingGuard public immutable pauseController;
    uint16 public immutable creatorFeeBps;
    uint64 public immutable launchTimestamp;
    bool public immutable maxWalletProtection;

    uint256 public immutable curveInventory;
    uint256 public immutable dexLiquidityReserve;
    uint256 public immutable virtualTokenStart;
    uint256 public immutable virtualTokenEnd;
    uint256 public immutable virtualEthStart;
    uint256 public immutable virtualEthEnd;
    uint256 public immutable invariant;

    uint256 public soldTokens;
    uint256 public netEthRaised;
    State public state;
    mapping(address => uint256) public feeCredit;
    uint256 public totalFeeLiability;

    event Bought(address indexed buyer, address indexed referrer, uint256 grossEth, uint256 netEth, uint256 tokensOut);
    event Sold(address indexed seller, address indexed referrer, uint256 tokensIn, uint256 grossEth, uint256 netEthOut);
    event FeeAccrued(address indexed recipient, uint256 amount);
    event FeeClaimed(address indexed recipient, uint256 amount);
    event Graduated(uint256 soldTokens, uint256 netEthRaised);
    event Migrated(address indexed pair, uint256 liquidityPositionId, uint256 tokenAmount, uint256 ethAmount);

    constructor(
        address token_,
        address creator_,
        address treasury_,
        address communityCampaign_,
        address migrator_,
        address pauseController_,
        uint16 creatorFeeBps_,
        bool maxWalletProtection_,
        uint256 curveInventory_,
        uint256 dexLiquidityReserve_,
        uint256 virtualTokenStart_,
        uint256 virtualTokenEnd_,
        uint256 virtualEthStart_,
        uint256 virtualEthEnd_
    ) {
        if (
            token_ == address(0) || creator_ == address(0) || treasury_ == address(0)
                || communityCampaign_ == address(0) || migrator_ == address(0) || pauseController_ == address(0)
        ) revert InvalidAddress();
        if (token_.code.length == 0 || migrator_.code.length == 0 || pauseController_.code.length == 0) {
            revert InvalidContract();
        }
        if (
            creatorFeeBps_ > RpillEconomics.MAX_CREATOR_FEE_BPS
                || RpillEconomics.PLATFORM_FEE_BPS + creatorFeeBps_ > RpillEconomics.MAX_TOTAL_FEE_BPS
        ) revert InvalidConfiguration();
        if (
            curveInventory_ == 0 || dexLiquidityReserve_ == 0 || virtualTokenStart_ <= curveInventory_
                || virtualTokenEnd_ != virtualTokenStart_ - curveInventory_ || virtualEthStart_ == 0
                || virtualEthEnd_ <= virtualEthStart_
        ) revert InvalidConfiguration();

        token = IERC20(token_);
        creator = creator_;
        treasury = treasury_;
        communityCampaign = communityCampaign_;
        migrator = IRpillDexMigrator(migrator_);
        pauseController = IRpillTradingGuard(pauseController_);
        creatorFeeBps = creatorFeeBps_;
        maxWalletProtection = maxWalletProtection_;
        launchTimestamp = uint64(block.timestamp);
        curveInventory = curveInventory_;
        dexLiquidityReserve = dexLiquidityReserve_;
        virtualTokenStart = virtualTokenStart_;
        virtualTokenEnd = virtualTokenEnd_;
        virtualEthStart = virtualEthStart_;
        virtualEthEnd = virtualEthEnd_;
        invariant = virtualTokenStart_ * virtualEthStart_;
        state = State.Curve;
    }

    receive() external payable {
        revert DirectEthNotAccepted();
    }

    function totalFeeBps() public view returns (uint256) {
        return RpillEconomics.PLATFORM_FEE_BPS + creatorFeeBps;
    }

    function currentVirtualTokenReserve() public view returns (uint256) {
        return virtualTokenStart - soldTokens;
    }

    function currentVirtualEthReserve() public view returns (uint256) {
        return invariant / currentVirtualTokenReserve();
    }

    function quoteBuy(uint256 grossEth)
        public
        view
        returns (uint256 tokensOut, uint256 netEth, uint256 maximumGrossEth)
    {
        if (grossEth == 0) return (0, 0, 0);
        uint256 currentY = currentVirtualEthReserve();
        uint256 remainingNetEth = virtualEthEnd > currentY ? virtualEthEnd - currentY : 0;
        uint256 feeBps = totalFeeBps();
        maximumGrossEth = remainingNetEth == 0
            ? 0
            : Math.mulDiv(remainingNetEth, RpillEconomics.BPS, RpillEconomics.BPS - feeBps, Math.Rounding.Ceil);

        // The caller must not overpay the final curve segment. We intentionally do not silently
        // accept only part of msg.value because that would strand excess ETH in the curve.
        netEth = Math.mulDiv(grossEth, RpillEconomics.BPS - feeBps, RpillEconomics.BPS);
        if (netEth == 0 || netEth > remainingNetEth) return (0, netEth, maximumGrossEth);

        uint256 nextY = currentY + netEth;
        uint256 nextX = invariant / nextY;
        uint256 currentX = currentVirtualTokenReserve();
        tokensOut = currentX - nextX;
        uint256 remainingTokens = curveInventory - soldTokens;
        if (tokensOut > remainingTokens) tokensOut = remainingTokens;
    }

    function buy(uint256 minTokensOut, address referrer, uint256 deadline)
        external
        payable
        nonReentrant
        returns (uint256 tokensOut)
    {
        if (block.timestamp > deadline) revert DeadlineExpired();
        if (state != State.Curve) revert CurveClosed();
        _requireTradingOpen();
        uint256 netEth;
        uint256 maximumGrossEth;
        (tokensOut, netEth, maximumGrossEth) = quoteBuy(msg.value);
        if (msg.value == 0) revert InvalidAmount();
        if (msg.value > maximumGrossEth || tokensOut == 0 || netEth == 0) revert InsufficientCurveLiquidity();
        if (tokensOut < minTokensOut) revert SlippageExceeded();

        _accrueFees(msg.value, referrer);
        soldTokens += tokensOut;
        netEthRaised += netEth;
        token.safeTransfer(msg.sender, tokensOut);

        if (maxWalletProtection && block.timestamp < uint256(launchTimestamp) + RpillEconomics.MAX_WALLET_DURATION) {
            uint256 maxWallet =
                Math.mulDiv(RpillEconomics.TOTAL_SUPPLY, RpillEconomics.MAX_WALLET_BPS, RpillEconomics.BPS);
            if (token.balanceOf(msg.sender) > maxWallet) revert MaxWalletExceeded();
        }

        emit Bought(msg.sender, referrer, msg.value, netEth, tokensOut);
        _maybeGraduate();
    }

    function quoteSell(uint256 tokenAmount) public view returns (uint256 grossEth, uint256 netEthOut) {
        if (tokenAmount == 0) return (0, 0);
        if (tokenAmount > soldTokens) revert InsufficientCurveLiquidity();
        uint256 currentX = currentVirtualTokenReserve();
        uint256 currentY = currentVirtualEthReserve();
        uint256 nextX = currentX + tokenAmount;
        uint256 nextY = invariant / nextX;
        grossEth = currentY - nextY;
        netEthOut = Math.mulDiv(grossEth, RpillEconomics.BPS - totalFeeBps(), RpillEconomics.BPS);
    }

    function sell(uint256 tokenAmount, uint256 minEthOut, address referrer, uint256 deadline)
        external
        nonReentrant
        returns (uint256 netEthOut)
    {
        if (block.timestamp > deadline) revert DeadlineExpired();
        if (state != State.Curve) revert CurveClosed();
        _requireTradingOpen();
        if (tokenAmount == 0) revert InvalidAmount();
        (uint256 grossEth, uint256 quotedNetEth) = quoteSell(tokenAmount);
        if (quotedNetEth < minEthOut) revert SlippageExceeded();
        if (grossEth == 0 || grossEth > netEthRaised || grossEth > address(this).balance) {
            revert InsufficientCurveLiquidity();
        }

        token.safeTransferFrom(msg.sender, address(this), tokenAmount);
        soldTokens -= tokenAmount;
        netEthRaised -= grossEth;
        _accrueFees(grossEth, referrer);
        netEthOut = quotedNetEth;
        (bool ok,) = msg.sender.call{value: netEthOut}("");
        if (!ok) revert InsufficientCurveLiquidity();
        emit Sold(msg.sender, referrer, tokenAmount, grossEth, netEthOut);
    }

    function migrate() external nonReentrant returns (address pair, uint256 liquidityPositionId) {
        if (state != State.Migrating) revert NotGraduated();
        uint256 ethAmount = netEthRaised;
        uint256 tokenAmount = dexLiquidityReserve;
        if (ethAmount == 0) revert NotGraduated();

        token.forceApprove(address(migrator), tokenAmount);
        (pair, liquidityPositionId) = migrator.migrate{value: ethAmount}(
            address(token), tokenAmount, ethAmount, RpillEconomics.LIQUIDITY_LOCK_DURATION
        );
        token.forceApprove(address(migrator), 0);
        netEthRaised = 0;
        state = State.Dex;
        emit Migrated(pair, liquidityPositionId, tokenAmount, ethAmount);
    }

    /// @notice ETH that is not part of curve reserve or accrued fee liabilities.
    /// @dev Normally zero. Positive values can only arise from forced ETH and are never spendable by protocol flows.
    function unaccountedEth() external view returns (uint256) {
        uint256 accounted = netEthRaised + totalFeeLiability;
        uint256 balance = address(this).balance;
        return balance > accounted ? balance - accounted : 0;
    }

    function isSolvent() external view returns (bool) {
        return address(this).balance >= netEthRaised + totalFeeLiability;
    }

    function claimFees() external nonReentrant returns (uint256 amount) {
        amount = feeCredit[msg.sender];
        if (amount == 0) revert NothingToClaim();
        feeCredit[msg.sender] = 0;
        totalFeeLiability -= amount;
        (bool ok,) = msg.sender.call{value: amount}("");
        if (!ok) revert NothingToClaim();
        emit FeeClaimed(msg.sender, amount);
    }

    function _requireTradingOpen() internal view {
        if (pauseController.tradingPaused()) revert TradingPaused();
    }

    function _accrueFees(uint256 grossEth, address referrer) internal {
        uint256 platformFee = Math.mulDiv(grossEth, RpillEconomics.PLATFORM_FEE_BPS, RpillEconomics.BPS);
        uint256 creatorFee = Math.mulDiv(grossEth, creatorFeeBps, RpillEconomics.BPS);
        totalFeeLiability += platformFee + creatorFee;
        uint256 treasuryFee = Math.mulDiv(platformFee, RpillEconomics.TREASURY_SHARE_BPS, RpillEconomics.BPS);
        uint256 referralFee = Math.mulDiv(platformFee, RpillEconomics.REFERRAL_SHARE_BPS, RpillEconomics.BPS);
        uint256 communityFee = platformFee - treasuryFee - referralFee;

        feeCredit[treasury] += treasuryFee;
        emit FeeAccrued(treasury, treasuryFee);
        if (referrer == address(0) || referrer == msg.sender) {
            feeCredit[communityCampaign] += communityFee + referralFee;
            emit FeeAccrued(communityCampaign, communityFee + referralFee);
        } else {
            feeCredit[communityCampaign] += communityFee;
            feeCredit[referrer] += referralFee;
            emit FeeAccrued(communityCampaign, communityFee);
            emit FeeAccrued(referrer, referralFee);
        }
        if (creatorFee != 0) {
            feeCredit[creator] += creatorFee;
            emit FeeAccrued(creator, creatorFee);
        }
    }

    function _maybeGraduate() internal {
        if (soldTokens >= curveInventory || currentVirtualEthReserve() >= virtualEthEnd) {
            state = State.Migrating;
            emit Graduated(soldTokens, netEthRaised);
        }
    }
}
