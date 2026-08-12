import { launchEconomics, tokenEconomics, tradingEconomics } from "@/config/economics";
import { isSupportedExecutionNetwork } from "@/config/networks";
import type { LaunchMode } from "./launchAllocation";

export const artworkRules = Object.freeze({
  acceptedMimeTypes: ["image/png", "image/jpeg", "image/webp"] as const,
  maximumBytes: 5 * 1024 * 1024,
  minimumPixels: 128,
});

export interface ArtworkMetadata {
  name: string;
  type: string;
  size: number;
  width: number;
  height: number;
  objectKey?: string;
}

export interface LaunchDetailsInput {
  artwork: ArtworkMetadata | null;
  name: string;
  ticker: string;
  description: string;
  networkId: string;
  website: string;
  xUrl: string;
  telegramUrl: string;
}

export interface LaunchConfigInput {
  mode: LaunchMode;
  creatorAllocationPercent: number;
  creatorFeePercent: number;
  initialPurchaseEth: number;
  maximumInitialPurchaseEth: number;
  maxWalletProtection: boolean;
}

export interface LaunchReviewInput {
  supplyImmutableConfirmed: boolean;
  launchImmutableConfirmed: boolean;
  walletConnected: boolean;
  walletEthBalance: number;
  estimatedGasEth: number;
  initialPurchaseEth: number;
  mode: LaunchMode;
}

export type ValidationErrors<T extends string> = Partial<Record<T, string>>;

function validHttpUrl(value: string) {
  if (!value.trim()) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function normalizeTicker(value: string) {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
}

export function validateArtwork(artwork: ArtworkMetadata | null) {
  if (!artwork) return "Artwork is required.";
  if (!artworkRules.acceptedMimeTypes.includes(artwork.type as typeof artworkRules.acceptedMimeTypes[number])) {
    return "Use PNG, JPG, or WebP artwork.";
  }
  if (artwork.size > artworkRules.maximumBytes) return "Artwork must be 5 MB or smaller.";
  if (artwork.width < artworkRules.minimumPixels || artwork.height < artworkRules.minimumPixels) {
    return "Artwork must be at least 128×128 pixels.";
  }
  return null;
}

export function validateLaunchDetails(input: LaunchDetailsInput, existingTickers: ReadonlySet<string>) {
  const errors: ValidationErrors<keyof LaunchDetailsInput> = {};
  const artworkError = validateArtwork(input.artwork);
  if (artworkError) errors.artwork = artworkError;
  const name = input.name.trim();
  if (name.length < 2 || name.length > 32) errors.name = "Token name must be 2–32 characters.";
  if (!/^[A-Z0-9]{2,8}$/.test(input.ticker)) errors.ticker = "Ticker must be 2–8 uppercase letters or numbers.";
  else if (existingTickers.has(input.ticker)) errors.ticker = "This ticker already exists in the current dataset.";
  const description = input.description.trim();
  if (description.length < 20 || description.length > 500) errors.description = "Description must be 20–500 characters.";
  if (!isSupportedExecutionNetwork(input.networkId)) errors.networkId = "Choose a network with a verified Rpill deployment.";
  if (!validHttpUrl(input.website)) errors.website = "Enter a valid HTTP(S) website URL.";
  if (!validHttpUrl(input.xUrl)) errors.xUrl = "Enter a valid HTTP(S) X URL.";
  if (!validHttpUrl(input.telegramUrl)) errors.telegramUrl = "Enter a valid HTTP(S) Telegram URL.";
  return errors;
}

export function validateLaunchConfiguration(input: LaunchConfigInput) {
  const errors: ValidationErrors<keyof LaunchConfigInput> = {};
  if (input.mode === "fair") {
    if (input.creatorAllocationPercent !== 0) errors.creatorAllocationPercent = "Fair Launch creator allocation must be 0%.";
    if (input.creatorFeePercent !== 0) errors.creatorFeePercent = "Fair Launch creator fee must be 0%.";
  } else {
    if (input.creatorAllocationPercent < 0 || input.creatorAllocationPercent > launchEconomics.maximumCreatorAllocationPercent) {
      errors.creatorAllocationPercent = `Creator allocation must be between 0% and ${launchEconomics.maximumCreatorAllocationPercent}%.`;
    }
    if (input.creatorFeePercent < 0 || input.creatorFeePercent > tradingEconomics.maxCreatorFeePercent) {
      errors.creatorFeePercent = `Creator fee must be between 0% and ${tradingEconomics.maxCreatorFeePercent}%.`;
    }
    if (tradingEconomics.platformFeePercent + input.creatorFeePercent > tradingEconomics.maxTotalFeePercent) {
      errors.creatorFeePercent = `Total trading fee cannot exceed ${tradingEconomics.maxTotalFeePercent}%.`;
    }
  }
  if (!Number.isFinite(input.initialPurchaseEth) || input.initialPurchaseEth < 0) errors.initialPurchaseEth = "Initial purchase cannot be negative.";
  else if (input.initialPurchaseEth > input.maximumInitialPurchaseEth) errors.initialPurchaseEth = "Initial purchase exceeds available curve capacity.";
  return errors;
}

export function getCreationFeeUsd(mode: LaunchMode) {
  return mode === "fair" ? launchEconomics.fairLaunchCreationFeeUsd : launchEconomics.creatorLaunchCreationFeeUsd;
}

export function validateLaunchReview(input: LaunchReviewInput) {
  const errors: ValidationErrors<"confirmations" | "wallet" | "balance"> = {};
  if (!input.supplyImmutableConfirmed || !input.launchImmutableConfirmed) errors.confirmations = "Both immutable launch confirmations are required.";
  if (!input.walletConnected) errors.wallet = "Connect a wallet before creating the token.";
  return errors;
}
