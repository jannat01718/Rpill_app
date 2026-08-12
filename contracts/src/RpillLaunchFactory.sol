// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Math} from "@openzeppelin/contracts/utils/math/Math.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {RpillToken} from "./RpillToken.sol";
import {CreatorVestingVault} from "./CreatorVestingVault.sol";
import {RpillBondingCurve} from "./RpillBondingCurve.sol";
import {RpillEconomics} from "./libraries/RpillEconomics.sol";
import {IRpillPriceOracle} from "./interfaces/IRpillPriceOracle.sol";

/// @notice Factory for immutable Fair Launch and Creator Launch configurations.
/// @dev The owner selects the oracle, fee destinations and DEX migrator used for future launches.
contract RpillLaunchFactory is ReentrancyGuard {
    using SafeERC20 for RpillToken;

    enum LaunchMode {
        Fair,
        Creator
    }

    error Unauthorized();
    error InvalidAddress();
    error InvalidContract();
    error InvalidCreatorConfiguration();
    error InsufficientCreationFee();
    error InvalidOraclePrice();
    error FeeTransferFailed();
    error RefundFailed();
    error InvalidTokenMetadata();
    error DuplicateSymbol();
    error CreationPaused();

    address public owner;
    address public treasury;
    address public communityCampaign;
    address public dexMigrator;
    IRpillPriceOracle public priceOracle;
    bool public creationPaused;
    bool public tradingPaused;

    struct LaunchRecord {
        address token;
        address curve;
        address vestingVault;
        address creator;
        LaunchMode mode;
        uint16 creatorAllocationBps;
        uint16 creatorFeeBps;
        bool maxWalletProtection;
        uint64 createdAt;
    }

    LaunchRecord[] public launches;
    mapping(address => bool) public isRpillToken;
    mapping(bytes32 => bool) public usedSymbolHash;

    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    event PriceOracleUpdated(address indexed previousOracle, address indexed newOracle);
    event FeeDestinationsUpdated(address indexed treasury, address indexed communityCampaign);
    event DexMigratorUpdated(address indexed previousMigrator, address indexed newMigrator);
    event CreationPauseUpdated(bool paused);
    event TradingPauseUpdated(bool paused);
    event LaunchCreated(
        uint256 indexed launchId,
        address indexed token,
        address indexed creator,
        address curve,
        address vestingVault,
        LaunchMode mode,
        uint16 creatorAllocationBps,
        uint16 creatorFeeBps,
        bool maxWalletProtection
    );

    modifier onlyOwner() {
        if (msg.sender != owner) revert Unauthorized();
        _;
    }

    constructor(
        address owner_,
        address treasury_,
        address communityCampaign_,
        address priceOracle_,
        address dexMigrator_
    ) {
        if (
            owner_ == address(0) || treasury_ == address(0) || communityCampaign_ == address(0)
                || priceOracle_ == address(0) || dexMigrator_ == address(0)
        ) revert InvalidAddress();
        if (priceOracle_.code.length == 0 || dexMigrator_.code.length == 0) revert InvalidContract();
        owner = owner_;
        treasury = treasury_;
        communityCampaign = communityCampaign_;
        priceOracle = IRpillPriceOracle(priceOracle_);
        dexMigrator = dexMigrator_;
    }

    function creationFeeWei(LaunchMode mode) public view returns (uint256) {
        uint256 ethUsdE18 = priceOracle.ethUsdPriceE18();
        if (ethUsdE18 == 0) revert InvalidOraclePrice();
        return _creationFeeWei(mode, ethUsdE18);
    }

    function createLaunch(
        string calldata name,
        string calldata symbol,
        LaunchMode mode,
        uint16 creatorAllocationBps,
        uint16 creatorFeeBps,
        bool maxWalletProtection
    )
        external
        payable
        nonReentrant
        returns (uint256 launchId, address tokenAddress, address curveAddress, address vestingVaultAddress)
    {
        if (creationPaused) {
            revert CreationPaused();
        }
        _validateTokenMetadata(name, symbol);
        bytes32 symbolHash = keccak256(bytes(symbol));
        if (usedSymbolHash[symbolHash]) revert DuplicateSymbol();

        if (mode == LaunchMode.Fair) {
            if (creatorAllocationBps != 0 || creatorFeeBps != 0 || maxWalletProtection) {
                revert InvalidCreatorConfiguration();
            }
        } else if (
            creatorAllocationBps > RpillEconomics.MAX_CREATOR_ALLOCATION_BPS
                || creatorFeeBps > RpillEconomics.MAX_CREATOR_FEE_BPS
                || RpillEconomics.PLATFORM_FEE_BPS + creatorFeeBps > RpillEconomics.MAX_TOTAL_FEE_BPS
        ) {
            revert InvalidCreatorConfiguration();
        }

        // Read the oracle once so creation fee and curve calibration use the exact same price snapshot.
        uint256 ethUsdE18 = priceOracle.ethUsdPriceE18();
        if (ethUsdE18 == 0) revert InvalidOraclePrice();
        uint256 requiredCreationFee = _creationFeeWei(mode, ethUsdE18);
        if (msg.value < requiredCreationFee) revert InsufficientCreationFee();

        RpillToken launchedToken = new RpillToken(name, symbol, address(this));
        tokenAddress = address(launchedToken);

        uint256 creatorAllocation = Math.mulDiv(RpillEconomics.TOTAL_SUPPLY, creatorAllocationBps, RpillEconomics.BPS);
        uint256 creatorImmediate =
            Math.mulDiv(creatorAllocation, RpillEconomics.CREATOR_IMMEDIATE_BPS, RpillEconomics.BPS);
        uint256 creatorVested = creatorAllocation - creatorImmediate;
        uint256 curveInventory = RpillEconomics.TOTAL_SUPPLY - RpillEconomics.DEX_LIQUIDITY_TOKENS - creatorAllocation;

        (uint256 virtualTokenStart, uint256 virtualTokenEnd, uint256 virtualEthStart, uint256 virtualEthEnd) =
            _calibrateCurve(curveInventory, RpillEconomics.DEX_LIQUIDITY_TOKENS, ethUsdE18);

        RpillBondingCurve curve = new RpillBondingCurve(
            tokenAddress,
            msg.sender,
            treasury,
            communityCampaign,
            dexMigrator,
            address(this),
            creatorFeeBps,
            maxWalletProtection,
            curveInventory,
            RpillEconomics.DEX_LIQUIDITY_TOKENS,
            virtualTokenStart,
            virtualTokenEnd,
            virtualEthStart,
            virtualEthEnd
        );
        curveAddress = address(curve);

        if (creatorVested != 0) {
            CreatorVestingVault vault = new CreatorVestingVault(
                tokenAddress,
                msg.sender,
                uint64(block.timestamp),
                uint64(RpillEconomics.CREATOR_VESTING_DURATION),
                creatorVested
            );
            vestingVaultAddress = address(vault);
            launchedToken.safeTransfer(vestingVaultAddress, creatorVested);
        }
        if (creatorImmediate != 0) launchedToken.safeTransfer(msg.sender, creatorImmediate);
        launchedToken.safeTransfer(curveAddress, curveInventory + RpillEconomics.DEX_LIQUIDITY_TOKENS);

        launchId = launches.length;
        launches.push(
            LaunchRecord({
                token: tokenAddress,
                curve: curveAddress,
                vestingVault: vestingVaultAddress,
                creator: msg.sender,
                mode: mode,
                creatorAllocationBps: creatorAllocationBps,
                creatorFeeBps: creatorFeeBps,
                maxWalletProtection: maxWalletProtection,
                createdAt: uint64(block.timestamp)
            })
        );
        isRpillToken[tokenAddress] = true;
        usedSymbolHash[symbolHash] = true;

        emit LaunchCreated(
            launchId,
            tokenAddress,
            msg.sender,
            curveAddress,
            vestingVaultAddress,
            mode,
            creatorAllocationBps,
            creatorFeeBps,
            maxWalletProtection
        );

        (bool feeOk,) = treasury.call{value: requiredCreationFee}("");
        if (!feeOk) revert FeeTransferFailed();
        uint256 refund = msg.value - requiredCreationFee;
        if (refund != 0) {
            (bool refundOk,) = msg.sender.call{value: refund}("");
            if (!refundOk) revert RefundFailed();
        }
    }

    function launchCount() external view returns (uint256) {
        return launches.length;
    }

    function transferOwnership(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert InvalidAddress();
        address previous = owner;
        owner = newOwner;
        emit OwnershipTransferred(previous, newOwner);
    }

    function setPriceOracle(address newOracle) external onlyOwner {
        if (newOracle == address(0)) revert InvalidAddress();
        if (newOracle.code.length == 0) revert InvalidContract();
        address previous = address(priceOracle);
        priceOracle = IRpillPriceOracle(newOracle);
        emit PriceOracleUpdated(previous, newOracle);
    }

    function setFeeDestinations(address newTreasury, address newCommunityCampaign) external onlyOwner {
        if (newTreasury == address(0) || newCommunityCampaign == address(0)) revert InvalidAddress();
        treasury = newTreasury;
        communityCampaign = newCommunityCampaign;
        emit FeeDestinationsUpdated(newTreasury, newCommunityCampaign);
    }

    function setDexMigrator(address newMigrator) external onlyOwner {
        if (newMigrator == address(0)) revert InvalidAddress();
        if (newMigrator.code.length == 0) revert InvalidContract();
        address previous = dexMigrator;
        dexMigrator = newMigrator;
        emit DexMigratorUpdated(previous, newMigrator);
    }

    /// @notice Stops only creation of new launches. Existing launches remain readable and tradeable unless trading is paused separately.
    function setCreationPaused(bool paused) external onlyOwner {
        creationPaused = paused;
        emit CreationPauseUpdated(paused);
    }

    /// @notice Global emergency trading switch consumed by every curve created by this factory.
    /// @dev Migration and fee claims remain available so a pause cannot permanently trap completed launches or accrued fees.
    function setTradingPaused(bool paused) external onlyOwner {
        tradingPaused = paused;
        emit TradingPauseUpdated(paused);
    }

    function _creationFeeWei(LaunchMode mode, uint256 ethUsdE18) internal pure returns (uint256) {
        uint256 feeUsdE18 = mode == LaunchMode.Fair
            ? RpillEconomics.FAIR_CREATION_FEE_USD_E18
            : RpillEconomics.CREATOR_CREATION_FEE_USD_E18;
        return Math.mulDiv(feeUsdE18, 1 ether, ethUsdE18);
    }

    function _validateTokenMetadata(string calldata name, string calldata symbol) internal pure {
        bytes memory nameBytes = bytes(name);
        bytes memory symbolBytes = bytes(symbol);
        if (nameBytes.length < 2 || nameBytes.length > 32 || symbolBytes.length < 2 || symbolBytes.length > 8) {
            revert InvalidTokenMetadata();
        }
        for (uint256 i; i < symbolBytes.length; ++i) {
            bytes1 c = symbolBytes[i];
            bool upper = c >= 0x41 && c <= 0x5A;
            bool digit = c >= 0x30 && c <= 0x39;
            if (!upper && !digit) revert InvalidTokenMetadata();
        }
    }

    function _calibrateCurve(uint256 curveTokens, uint256 liquidityTokens, uint256 ethUsdE18)
        internal
        pure
        returns (uint256 virtualTokenStart, uint256 virtualTokenEnd, uint256 virtualEthStart, uint256 virtualEthEnd)
    {
        if (curveTokens <= liquidityTokens || ethUsdE18 == 0) revert InvalidCreatorConfiguration();
        virtualTokenStart = Math.mulDiv(curveTokens, curveTokens, curveTokens - liquidityTokens);
        virtualTokenEnd = virtualTokenStart - curveTokens;

        uint256 finalPriceUsdE18 =
            Math.mulDiv(RpillEconomics.MIGRATION_FDV_USD_E18, 1 ether, RpillEconomics.TOTAL_SUPPLY);
        uint256 finalPriceEthE18 = Math.mulDiv(finalPriceUsdE18, 1 ether, ethUsdE18);
        virtualEthEnd = Math.mulDiv(finalPriceEthE18, virtualTokenEnd, 1 ether);
        uint256 netEthTarget = Math.mulDiv(finalPriceEthE18, liquidityTokens, 1 ether);
        if (virtualEthEnd <= netEthTarget) revert InvalidCreatorConfiguration();
        virtualEthStart = virtualEthEnd - netEthTarget;
    }
}
