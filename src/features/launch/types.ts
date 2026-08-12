import type { SupportedNetwork } from "@/config/networks";
import type { ArtworkMetadata } from "@/domain/launchValidation";
import type { LaunchAllocation, LaunchMode } from "@/domain/launchAllocation";

export type LaunchStep = 1 | 2 | 3;

export interface ArtworkSelection extends ArtworkMetadata {
  file: File;
  previewUrl: string;
}

export interface LaunchDetails {
  artwork: ArtworkSelection | null;
  name: string;
  ticker: string;
  description: string;
  networkId: SupportedNetwork["id"];
  website: string;
  xUrl: string;
  telegramUrl: string;
}

export interface LaunchConfiguration {
  mode: LaunchMode;
  creatorAllocationPercent: number;
  creatorFeePercent: number;
  initialPurchaseEth: number;
  maxWalletProtection: boolean;
}

export interface LaunchConfirmations {
  supplyImmutable: boolean;
  launchImmutable: boolean;
}

export interface LaunchWalletSnapshot {
  connected: boolean;
  address?: `0x${string}`;
  ethBalance: number;
  estimatedGasEth: number;
}

export interface TokenLaunchRequest {
  details: Omit<LaunchDetails, "artwork"> & { artwork: ArtworkMetadata };
  configuration: LaunchConfiguration;
  allocation: LaunchAllocation;
  confirmations: LaunchConfirmations;
}

export interface TokenLaunchResult {
  adapter: "production";
  referenceId: string;
  contractAddress?: `0x${string}`;
  createdAtIso: string;
  request: TokenLaunchRequest;
}
