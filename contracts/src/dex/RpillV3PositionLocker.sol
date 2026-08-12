// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC721} from "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import {IERC721Receiver} from "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";
import {INonfungiblePositionManagerMinimal} from "../interfaces/dex/INonfungiblePositionManagerMinimal.sol";

/// @notice Custodies Uniswap v3 position NFTs for the protocol-defined lock period.
/// @dev Anybody may collect accrued fees to the immutable beneficiary or release an expired lock.
contract RpillV3PositionLocker is IERC721Receiver {
    error Unauthorized();
    error InvalidAddress();
    error InvalidLockDuration();
    error PositionNotCustodied();
    error PositionAlreadyLocked();
    error PositionNotLocked();
    error PositionStillLocked(uint256 unlockAt);

    address public immutable migrator;
    address public immutable positionManager;
    address public immutable beneficiary;

    mapping(uint256 => uint64) public unlockAt;

    event PositionLocked(uint256 indexed tokenId, uint64 unlockAt);
    event PositionReleased(uint256 indexed tokenId, address indexed beneficiary);
    event FeesCollected(uint256 indexed tokenId, uint256 amount0, uint256 amount1);

    constructor(address migrator_, address positionManager_, address beneficiary_) {
        if (migrator_ == address(0) || positionManager_ == address(0) || beneficiary_ == address(0)) {
            revert InvalidAddress();
        }
        migrator = migrator_;
        positionManager = positionManager_;
        beneficiary = beneficiary_;
    }

    modifier onlyMigrator() {
        if (msg.sender != migrator) revert Unauthorized();
        _;
    }

    function registerLock(uint256 tokenId, uint256 duration) external onlyMigrator {
        if (duration == 0 || duration > type(uint64).max - block.timestamp) revert InvalidLockDuration();
        if (unlockAt[tokenId] != 0) revert PositionAlreadyLocked();
        if (IERC721(positionManager).ownerOf(tokenId) != address(this)) revert PositionNotCustodied();
        uint64 unlock = uint64(block.timestamp + duration);
        unlockAt[tokenId] = unlock;
        emit PositionLocked(tokenId, unlock);
    }

    function collectFees(uint256 tokenId) external returns (uint256 amount0, uint256 amount1) {
        if (unlockAt[tokenId] == 0) revert PositionNotLocked();
        if (IERC721(positionManager).ownerOf(tokenId) != address(this)) revert PositionNotCustodied();
        (amount0, amount1) = INonfungiblePositionManagerMinimal(positionManager)
            .collect(
                INonfungiblePositionManagerMinimal.CollectParams({
                tokenId: tokenId, recipient: beneficiary, amount0Max: type(uint128).max, amount1Max: type(uint128).max
            })
            );
        emit FeesCollected(tokenId, amount0, amount1);
    }

    function release(uint256 tokenId) external {
        uint64 unlock = unlockAt[tokenId];
        if (unlock == 0) revert PositionNotLocked();
        if (block.timestamp < unlock) revert PositionStillLocked(unlock);
        if (IERC721(positionManager).ownerOf(tokenId) != address(this)) revert PositionNotCustodied();
        delete unlockAt[tokenId];
        IERC721(positionManager).safeTransferFrom(address(this), beneficiary, tokenId);
        emit PositionReleased(tokenId, beneficiary);
    }

    function onERC721Received(address, address, uint256, bytes calldata) external view override returns (bytes4) {
        if (msg.sender != positionManager) revert Unauthorized();
        return IERC721Receiver.onERC721Received.selector;
    }
}
