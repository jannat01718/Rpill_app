import { shortenAddress } from "@/lib/address";

const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
});

const compactNumberFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 2,
});

const ethFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 4,
});

export function formatTokenNumber(value: number) {
  return Math.abs(value) >= 1_000 ? compactNumberFormatter.format(value) : numberFormatter.format(value);
}

export function formatTokenEth(value: number) {
  return `${ethFormatter.format(value)} ETH`;
}

export { shortenAddress };
