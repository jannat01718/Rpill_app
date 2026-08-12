// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Minimal protocol-level trading pause interface consumed by launch curves.
interface IRpillTradingGuard {
    function tradingPaused() external view returns (bool);
}
