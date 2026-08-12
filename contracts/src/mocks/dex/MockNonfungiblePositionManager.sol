// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {INonfungiblePositionManagerMinimal} from "../../interfaces/dex/INonfungiblePositionManagerMinimal.sol";
import {MockUniswapV3Pool} from "./MockUniswapV3Pool.sol";

contract MockNonfungiblePositionManager is ERC721, INonfungiblePositionManagerMinimal {
    using SafeERC20 for IERC20;

    uint256 public nextTokenId = 1;
    uint16 public useBps = 10_000;
    mapping(bytes32 => address) public pools;

    constructor() ERC721("Mock V3 Positions", "MV3P") {}

    function setUseBps(uint16 value) external {
        require(value <= 10_000, "BPS");
        useBps = value;
    }

    function poolFor(address token0, address token1, uint24 fee) external view returns (address) {
        return pools[keccak256(abi.encode(token0, token1, fee))];
    }

    function createAndInitializePoolIfNecessary(address token0, address token1, uint24 fee, uint160 sqrtPriceX96)
        external
        payable
        override
        returns (address pool)
    {
        bytes32 key = keccak256(abi.encode(token0, token1, fee));
        pool = pools[key];
        if (pool == address(0)) {
            pool = address(new MockUniswapV3Pool(sqrtPriceX96));
            pools[key] = pool;
        }
    }

    function mint(MintParams calldata params)
        external
        payable
        override
        returns (uint256 tokenId, uint128 liquidity, uint256 amount0, uint256 amount1)
    {
        amount0 = params.amount0Desired * useBps / 10_000;
        amount1 = params.amount1Desired * useBps / 10_000;
        require(amount0 >= params.amount0Min && amount1 >= params.amount1Min, "MIN");
        IERC20(params.token0).safeTransferFrom(msg.sender, address(this), amount0);
        IERC20(params.token1).safeTransferFrom(msg.sender, address(this), amount1);
        tokenId = nextTokenId++;
        liquidity = uint128(amount0 < amount1 ? amount0 : amount1);
        _safeMint(params.recipient, tokenId);
    }

    function collect(CollectParams calldata) external payable override returns (uint256 amount0, uint256 amount1) {
        return (0, 0);
    }
}
