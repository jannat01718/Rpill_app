// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IRpillPriceOracle} from "../interfaces/IRpillPriceOracle.sol";

contract MockPriceOracle is IRpillPriceOracle {
    uint256 public priceE18;

    constructor(uint256 initialPriceE18) {
        priceE18 = initialPriceE18;
    }

    function setPrice(uint256 newPriceE18) external {
        priceE18 = newPriceE18;
    }

    function ethUsdPriceE18() external view returns (uint256) {
        return priceE18;
    }
}
