import { randomBytes } from "node:crypto";
import { query } from "./pool";
import { getRpillChainByChainId } from "@/config/chains";

export function shortenAddress(address: string): string {
  return address.length > 12 ? `${address.slice(0, 6)}...${address.slice(-4)}` : address;
}

export function rawToNumber(raw: string | number | bigint | null | undefined, decimals = 18): number {
  if (raw === null || raw === undefined) return 0;
  const value = typeof raw === "bigint" ? raw : BigInt(String(raw).split(".")[0] || "0");
  const divisor = 10n ** BigInt(decimals);
  const whole = value / divisor;
  const fraction = value % divisor;
  return Number(whole) + Number(fraction) / Number(divisor);
}

export function numberToRawString(value: number, decimals = 18): string {
  if (!Number.isFinite(value) || value < 0) return "0";
  const fixed = value.toFixed(Math.min(decimals, 18));
  const [whole, fraction = ""] = fixed.split(".");
  return (BigInt(whole || "0") * 10n ** BigInt(decimals) + BigInt(fraction.padEnd(decimals, "0").slice(0, decimals) || "0")).toString();
}

export function networkIdForChain(chainId: number) {
  return getRpillChainByChainId(chainId)?.id ?? null;
}
export function networkNameForChain(chainId: number): "Sepolia" | "Robinhood" | "Base" {
  const id = networkIdForChain(chainId);
  if (id === "robinhood") return "Robinhood";
  if (id === "base") return "Base";
  return "Sepolia";
}

export async function ensureWalletIdentity(address: `0x${string}`): Promise<string> {
  await query(`INSERT INTO wallet_identities(wallet_address,last_seen_at) VALUES($1,now()) ON CONFLICT DO NOTHING`, [address]);
  const result = await query<{ id: string }>(`UPDATE wallet_identities SET last_seen_at=now() WHERE lower(wallet_address)=lower($1) RETURNING id`, [address]);
  if (!result.rows[0]) throw new Error("Wallet identity could not be created or loaded.");
  return result.rows[0].id;
}

export async function walletIdentityId(address: `0x${string}`): Promise<string | null> {
  const result = await query<{ id: string }>("SELECT id FROM wallet_identities WHERE lower(wallet_address)=lower($1)", [address]);
  return result.rows[0]?.id ?? null;
}

export function newInviteCode(): string { return randomBytes(6).toString("base64url").toUpperCase(); }
