// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Adapter boundary for TOKEN/WETH migration after a bonding curve graduates.
/// @dev The actual DEX/router is intentionally not hard-coded because the verified product spec does not define it.
interface IRpillDexMigrator {
    function migrate(address token, uint256 tokenAmount, uint256 ethAmount, uint256 liquidityLockDuration)
        external
        payable
        returns (address pair, uint256 liquidityPositionId);
}
