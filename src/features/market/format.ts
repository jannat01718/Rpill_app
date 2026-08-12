const compactUsd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

const standardUsd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 6,
});

const compactNumber = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatMarketUsd(value: number) {
  return Math.abs(value) >= 1_000 ? compactUsd.format(value) : standardUsd.format(value);
}

export function formatMarketNumber(value: number) {
  return compactNumber.format(value);
}

export function formatMarketChange(value: number) {
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
}
