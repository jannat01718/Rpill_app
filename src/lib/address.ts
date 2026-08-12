/** Return a compact EVM-style address while remaining safe for empty UI state. */
export function shortenAddress(address: string | null | undefined): string {
  if (!address) return "Not available";
  return address.length > 12 ? `${address.slice(0, 6)}...${address.slice(-4)}` : address;
}
