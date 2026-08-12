import type { SupportedNetwork } from "@/config/networks";

export type MarketNetworkId = SupportedNetwork["id"];
export type MarketTokenStatus = "New" | "Live" | "Graduating" | "Migrating" | "DEX";
export type MarketTab = "trending" | "new" | "near-migration" | "verified";
export type MarketSort = "trending" | "cap" | "volume" | "progress";

export interface MarketToken {
  name: string;
  symbol: string;
  avatar: string;
  networkId: MarketNetworkId;
  creator: string;
  priceUsd: number;
  change24h: number;
  marketCapUsd: number;
  volume24hUsd: number;
  holders: number;
  curveProgress: number;
  status: MarketTokenStatus;
  tags: readonly string[];
  verified?: boolean;
}

export interface MarketFiltersState {
  query: string;
  network: "all" | MarketNetworkId;
  status: "all" | MarketTokenStatus;
  tab: MarketTab;
  sort: MarketSort;
}
