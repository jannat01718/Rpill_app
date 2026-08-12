import { shortenAddress } from "@/lib/address";

export function shortenWalletAddress(address: `0x${string}` | undefined): string {
  return address ? shortenAddress(address) : "Not connected";
}

export function formatEthBalance(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "0 ETH";
  if (value < 0.0001) return "<0.0001 ETH";
  return `${value.toLocaleString("en-US", { maximumFractionDigits: 4 })} ETH`;
}
