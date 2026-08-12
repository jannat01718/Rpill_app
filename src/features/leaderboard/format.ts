export function formatLeaderboardUsd(value: number) {
  return new Intl.NumberFormat("en", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

export function formatLeaderboardNumber(value: number) {
  return new Intl.NumberFormat("en", { maximumFractionDigits: 0 }).format(value);
}

export function shortenLeaderboardWallet(wallet: string) {
  return wallet.length <= 14 ? wallet : `${wallet.slice(0, 6)}…${wallet.slice(-4)}`;
}
