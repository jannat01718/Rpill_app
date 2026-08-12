import type { RpillNetworkId } from "@/config/chains";

const publicFallbackRpc: Record<RpillNetworkId, string | undefined> = {
  sepolia: "https://ethereum-sepolia-rpc.publicnode.com",
  robinhood: "https://rpc.mainnet.chain.robinhood.com",
  base: "https://mainnet.base.org",
};

export function getConfiguredRpcUrl(networkId: RpillNetworkId): string | undefined {
  if (networkId === "sepolia") return process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL || publicFallbackRpc.sepolia;
  if (networkId === "robinhood") return process.env.NEXT_PUBLIC_ROBINHOOD_RPC_URL || publicFallbackRpc.robinhood;
  return process.env.NEXT_PUBLIC_BASE_RPC_URL || publicFallbackRpc.base;
}
