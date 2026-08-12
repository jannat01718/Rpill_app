import type { RpillNetworkId } from "@/config/chains";
import type { WalletNetworkSwitchResult } from "./types";

export interface Eip1193RequestProvider {
  request(args: { method: string; params?: readonly unknown[] | object }): Promise<unknown>;
}

export interface SwitchableNetwork {
  id: RpillNetworkId;
  name: string;
  chainId: number;
  hexChainId: `0x${string}`;
  nativeCurrency: { name: string; symbol: string; decimals: number };
  rpcUrl: string;
  explorerUrl: string;
}

export class WalletRequestError extends Error {
  constructor(
    message: string,
    public readonly code: number | string | undefined,
    public readonly causeValue?: unknown,
  ) {
    super(message);
    this.name = "WalletRequestError";
  }
}

function getErrorCode(error: unknown): number | string | undefined {
  if (!error || typeof error !== "object") return undefined;
  const code = (error as { code?: unknown }).code;
  return typeof code === "number" || typeof code === "string" ? code : undefined;
}

export function isUserRejectedWalletRequest(error: unknown): boolean {
  const code = getErrorCode(error);
  return code === 4001 || code === "ACTION_REJECTED";
}

export function isUnknownChainWalletError(error: unknown): boolean {
  const code = getErrorCode(error);
  return code === 4902 || code === "4902";
}

export function normalizeWalletError(error: unknown): WalletRequestError {
  if (error instanceof WalletRequestError) return error;
  const code = getErrorCode(error);
  if (isUserRejectedWalletRequest(error)) {
    return new WalletRequestError("Wallet request was rejected by the user.", code, error);
  }
  const message = error && typeof error === "object" && "message" in error && typeof (error as { message?: unknown }).message === "string"
    ? (error as { message: string }).message
    : "The wallet request could not be completed.";
  return new WalletRequestError(message, code, error);
}

export function isEip1193Provider(value: unknown): value is Eip1193RequestProvider {
  return Boolean(value && typeof value === "object" && "request" in value && typeof (value as { request?: unknown }).request === "function");
}

/**
 * Explicit EIP-3326/EIP-3085 switch flow:
 * 1. wallet_switchEthereumChain
 * 2. only if the wallet reports chain 4902, wallet_addEthereumChain
 * 3. switch once more after adding
 * User rejection is never converted into an add-chain attempt.
 */
export async function switchOrAddInjectedChain(
  provider: Eip1193RequestProvider,
  network: SwitchableNetwork,
): Promise<WalletNetworkSwitchResult> {
  try {
    await provider.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: network.hexChainId }],
    });
    return { networkId: network.id, chainId: network.chainId, added: false };
  } catch (error) {
    if (isUserRejectedWalletRequest(error)) throw normalizeWalletError(error);
    if (!isUnknownChainWalletError(error)) throw normalizeWalletError(error);
  }

  try {
    await provider.request({
      method: "wallet_addEthereumChain",
      params: [{
        chainId: network.hexChainId,
        chainName: network.name,
        nativeCurrency: network.nativeCurrency,
        rpcUrls: [network.rpcUrl],
        blockExplorerUrls: [network.explorerUrl],
      }],
    });
    await provider.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: network.hexChainId }],
    });
    return { networkId: network.id, chainId: network.chainId, added: true };
  } catch (error) {
    throw normalizeWalletError(error);
  }
}
