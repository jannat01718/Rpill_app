import { base, sepolia } from "viem/chains";
import { defineChain, type Chain } from "viem";

export type RpillNetworkId = "sepolia" | "robinhood" | "base";

export const RPILL_CHAIN_IDS = Object.freeze({
  sepolia: 11155111,
  robinhood: 4663,
  base: 8453,
} as const);

/**
 * Robinhood Chain network metadata is intentionally defined in one place.
 * RPC and explorer values come from Robinhood's published chain documentation.
 */
export const robinhoodMainnet = defineChain({
  id: RPILL_CHAIN_IDS.robinhood,
  name: "Robinhood Chain",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://rpc.mainnet.chain.robinhood.com"] },
  },
  blockExplorers: {
    default: { name: "Robinhood Chain Explorer", url: "https://robinhoodchain.blockscout.com" },
  },
});

export const rpillChains = [sepolia, robinhoodMainnet, base] as const;
export type RpillChain = (typeof rpillChains)[number];
export type RpillChainId = RpillChain["id"];

export interface RpillChainMetadata {
  id: RpillNetworkId;
  name: string;
  chainId: RpillChainId;
  hexChainId: `0x${string}`;
  chain: Chain;
  nativeCurrency: { name: string; symbol: string; decimals: number };
  rpcUrl: string;
  explorerUrl: string;
}

function toHexChainId(chainId: number): `0x${string}` {
  return `0x${chainId.toString(16)}`;
}

export const rpillChainMetadata: readonly RpillChainMetadata[] = [
  {
    id: "sepolia",
    name: "Sepolia Testnet",
    chainId: RPILL_CHAIN_IDS.sepolia,
    hexChainId: toHexChainId(RPILL_CHAIN_IDS.sepolia),
    chain: sepolia,
    nativeCurrency: sepolia.nativeCurrency,
    rpcUrl: sepolia.rpcUrls.default.http[0],
    explorerUrl: sepolia.blockExplorers.default.url,
  },
  {
    id: "robinhood",
    name: "Robinhood Mainnet",
    chainId: RPILL_CHAIN_IDS.robinhood,
    hexChainId: toHexChainId(RPILL_CHAIN_IDS.robinhood),
    chain: robinhoodMainnet,
    nativeCurrency: robinhoodMainnet.nativeCurrency,
    rpcUrl: robinhoodMainnet.rpcUrls.default.http[0],
    explorerUrl: robinhoodMainnet.blockExplorers.default.url,
  },
  {
    id: "base",
    name: "Base Mainnet",
    chainId: RPILL_CHAIN_IDS.base,
    hexChainId: toHexChainId(RPILL_CHAIN_IDS.base),
    chain: base,
    nativeCurrency: base.nativeCurrency,
    rpcUrl: base.rpcUrls.default.http[0],
    explorerUrl: base.blockExplorers.default.url,
  },
] as const;

export function getRpillChainByNetworkId(id: RpillNetworkId): RpillChainMetadata {
  const network = rpillChainMetadata.find((item) => item.id === id);
  if (!network) throw new Error(`Unsupported Rpill network: ${id}`);
  return network;
}

export function getRpillChainByChainId(chainId: number | undefined): RpillChainMetadata | null {
  if (chainId === undefined) return null;
  return rpillChainMetadata.find((item) => item.chainId === chainId) ?? null;
}

if (sepolia.id !== RPILL_CHAIN_IDS.sepolia || base.id !== RPILL_CHAIN_IDS.base || robinhoodMainnet.id !== RPILL_CHAIN_IDS.robinhood) {
  throw new Error("Rpill chain metadata is inconsistent with the locked chain IDs.");
}
