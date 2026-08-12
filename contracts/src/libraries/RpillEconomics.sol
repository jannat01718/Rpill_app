// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

library RpillEconomics {
    uint256 internal constant BPS = 10_000;
    uint256 internal constant TOTAL_SUPPLY = 1_000_000_000 ether;

    uint256 internal constant PLATFORM_FEE_BPS = 120; // 1.20%
    uint256 internal constant MAX_CREATOR_FEE_BPS = 80; // 0.80%
    uint256 internal constant MAX_TOTAL_FEE_BPS = 200; // 2.00%

    uint256 internal constant TREASURY_SHARE_BPS = 7_500; // 75% of platform fee
    uint256 internal constant REFERRAL_SHARE_BPS = 2_000; // 20% of platform fee
    uint256 internal constant COMMUNITY_SHARE_BPS = 500; // 5% of platform fee

    uint256 internal constant DEX_LIQUIDITY_BPS = 1_406; // integer helper only; exact allocation below
    uint256 internal constant DEX_LIQUIDITY_TOKENS = 140_625_000 ether; // exact 14.0625%
    uint256 internal constant MAX_CREATOR_ALLOCATION_BPS = 200; // 2%
    uint256 internal constant CREATOR_IMMEDIATE_BPS = 2_000; // 20% of creator allocation
    uint256 internal constant CREATOR_VESTED_BPS = 8_000; // 80% of creator allocation
    uint256 internal constant CREATOR_VESTING_DURATION = 60 days;

    uint256 internal constant MAX_WALLET_BPS = 100; // 1%
    uint256 internal constant MAX_WALLET_DURATION = 24 hours;
    uint256 internal constant LIQUIDITY_LOCK_DURATION = 365 days;

    uint256 internal constant MIGRATION_FDV_USD_E18 = 40_000 ether;
    uint256 internal constant FAIR_CREATION_FEE_USD_E18 = 2 ether;
    uint256 internal constant CREATOR_CREATION_FEE_USD_E18 = 5 ether;
}
