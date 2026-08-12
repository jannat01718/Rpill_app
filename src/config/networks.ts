import { rpillChainMetadata, type RpillNetworkId } from "./chains";

export interface SupportedNetwork {
  id: RpillNetworkId;
  name: string;
  chainId: number;
  hexChainId: `0x${string}`;
  rpcUrl: string;
  explorerUrl: string;
}

// The bundled execution module and verified deployment manifest currently target
// Sepolia only. Keep wallet metadata for the other chains, but do not advertise
// them as launch/trade networks until matching contracts and execution modules
// are configured. This prevents a request being persisted successfully and then
// failing only when the wallet transaction is prepared.
export const supportedNetworks: readonly SupportedNetwork[] = rpillChainMetadata
  .filter((network) => network.id === "sepolia")
  .map((network) => ({
  id: network.id,
  name: network.name,
  chainId: network.chainId,
  hexChainId: network.hexChainId,
  rpcUrl: network.rpcUrl,
  explorerUrl: network.explorerUrl,
}));

export function isSupportedExecutionNetwork(id: string): id is RpillNetworkId {
  return supportedNetworks.some((network) => network.id === id);
}
