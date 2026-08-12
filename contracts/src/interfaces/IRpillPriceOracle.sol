// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Chain-specific ETH/USD oracle abstraction used by Rpill launch contracts.
/// @dev Implementations MUST return USD per 1 ETH with 18 decimals and MUST revert on stale/invalid data.
interface IRpillPriceOracle {
    function ethUsdPriceE18() external view returns (uint256 priceE18);
}
