export function formatLaunchNumber(value: number, maximumFractionDigits = 4) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits }).format(value);
}

export function formatLaunchPercent(value: number, digits = 4) {
  return `${value.toFixed(digits).replace(/\.0+$/, "").replace(/(\.\d*?)0+$/, "$1")}%`;
}

export function formatLaunchEth(value: number) {
  if (!Number.isFinite(value)) return "—";
  return `${value.toFixed(value < 0.01 ? 6 : 4)} ETH`;
}
