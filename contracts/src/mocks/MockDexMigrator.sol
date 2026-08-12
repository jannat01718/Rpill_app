// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {IRpillDexMigrator} from "../interfaces/IRpillDexMigrator.sol";

contract MockDexMigrator is IRpillDexMigrator {
    using SafeERC20 for IERC20;

    address public immutable pair;
    uint256 public nextPositionId = 1;
    address public lastToken;
    uint256 public lastTokenAmount;
    uint256 public lastEthAmount;
    uint256 public lastLockDuration;

    constructor(address pair_) {
        pair = pair_;
    }

    function migrate(address token, uint256 tokenAmount, uint256 ethAmount, uint256 liquidityLockDuration)
        external
        payable
        returns (address pairAddress, uint256 liquidityPositionId)
    {
        require(msg.value == ethAmount, "VALUE");
        IERC20(token).safeTransferFrom(msg.sender, address(this), tokenAmount);
        lastToken = token;
        lastTokenAmount = tokenAmount;
        lastEthAmount = ethAmount;
        lastLockDuration = liquidityLockDuration;
        pairAddress = pair;
        liquidityPositionId = nextPositionId++;
    }
}
