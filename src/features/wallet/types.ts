import type { RpillNetworkId } from "@/config/chains";

export type WalletConnectionStatus = "disconnected" | "connecting" | "connected" | "reconnecting";

export interface WalletViewState {
  status: WalletConnectionStatus;
  connected: boolean;
  address?: `0x${string}`;
  fullAddress?: `0x${string}`;
  shortAddress: string;
  chainId?: number;
  networkId?: RpillNetworkId;
  networkName: string;
  supportedChain: boolean;
  ethBalance: number;
  formattedEthBalance: string;
  connectorName?: string;
  error: string | null;
}

export interface WalletNetworkSwitchResult {
  networkId: RpillNetworkId;
  chainId: number;
  added: boolean;
}
