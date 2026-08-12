// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Math} from "@openzeppelin/contracts/utils/math/Math.sol";
import {IRpillPriceOracle} from "../interfaces/IRpillPriceOracle.sol";
import {IAggregatorV3} from "../interfaces/IAggregatorV3.sol";

/// @notice ETH/USD adapter for a Chainlink-compatible AggregatorV3 feed.
/// @dev Converts the feed answer to 18 decimals and rejects stale/incomplete rounds.
contract ChainlinkEthUsdOracle is IRpillPriceOracle {
    error InvalidFeed();
    error InvalidMaxAge();
    error InvalidDecimals();
    error InvalidAnswer();
    error StalePrice();
    error IncompleteRound();

    IAggregatorV3 public immutable feed;
    uint256 public immutable maxAge;
    uint8 public immutable feedDecimals;

    constructor(address feed_, uint256 maxAge_) {
        if (feed_ == address(0)) revert InvalidFeed();
        if (maxAge_ == 0) revert InvalidMaxAge();
        uint8 decimals_ = IAggregatorV3(feed_).decimals();
        if (decimals_ > 18) revert InvalidDecimals();
        feed = IAggregatorV3(feed_);
        maxAge = maxAge_;
        feedDecimals = decimals_;
    }

    function ethUsdPriceE18() external view returns (uint256 priceE18) {
        (uint80 roundId, int256 answer,, uint256 updatedAt, uint80 answeredInRound) = feed.latestRoundData();
        if (answer <= 0) revert InvalidAnswer();
        if (updatedAt == 0 || answeredInRound < roundId) revert IncompleteRound();
        if (updatedAt > block.timestamp || block.timestamp - updatedAt > maxAge) revert StalePrice();

        uint256 unsignedAnswer = uint256(answer);
        uint256 scale = 10 ** (18 - feedDecimals);
        priceE18 = Math.mulDiv(unsignedAnswer, scale, 1);
        if (priceE18 == 0) revert InvalidAnswer();
    }
}
