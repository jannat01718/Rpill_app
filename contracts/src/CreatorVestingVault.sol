// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @notice Linear vesting vault for the vested 80% portion of a Creator Launch allocation.
contract CreatorVestingVault is ReentrancyGuard {
    using SafeERC20 for IERC20;

    error InvalidAddress();
    error InvalidSchedule();
    error NothingToRelease();

    IERC20 public immutable token;
    address public immutable beneficiary;
    uint64 public immutable start;
    uint64 public immutable duration;
    uint256 public immutable totalVestedAllocation;
    uint256 public released;

    event TokensReleased(address indexed beneficiary, uint256 amount, uint256 totalReleased);

    constructor(address token_, address beneficiary_, uint64 start_, uint64 duration_, uint256 totalVestedAllocation_) {
        if (token_ == address(0) || beneficiary_ == address(0)) revert InvalidAddress();
        if (duration_ == 0 || totalVestedAllocation_ == 0) revert InvalidSchedule();
        token = IERC20(token_);
        beneficiary = beneficiary_;
        start = start_;
        duration = duration_;
        totalVestedAllocation = totalVestedAllocation_;
    }

    function vestedAmount(uint64 timestamp) public view returns (uint256) {
        if (timestamp <= start) return 0;
        uint256 elapsed = timestamp - start;
        if (elapsed >= duration) return totalVestedAllocation;
        return (totalVestedAllocation * elapsed) / duration;
    }

    function releasable() public view returns (uint256) {
        return vestedAmount(uint64(block.timestamp)) - released;
    }

    function release() external nonReentrant returns (uint256 amount) {
        amount = releasable();
        if (amount == 0) revert NothingToRelease();
        released += amount;
        token.safeTransfer(beneficiary, amount);
        emit TokensReleased(beneficiary, amount, released);
    }
}
