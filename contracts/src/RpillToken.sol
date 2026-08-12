// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Permit} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";

/// @notice Fixed-supply Rpill-launched ERC-20. No post-construction mint path exists.
contract RpillToken is ERC20, ERC20Permit {
    error InvalidRecipient();

    constructor(string memory name_, string memory symbol_, address initialRecipient)
        ERC20(name_, symbol_)
        ERC20Permit(name_)
    {
        if (initialRecipient == address(0)) revert InvalidRecipient();
        _mint(initialRecipient, 1_000_000_000 ether);
    }
}
