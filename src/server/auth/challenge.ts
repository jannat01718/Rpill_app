import type { IssueChallengeInput, WalletAuthChallenge } from "./types";

const NONCE_BYTES = 16;
const CHALLENGE_TTL_MS = 5 * 60 * 1000;

function randomNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(NONCE_BYTES));
  return Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
}

export function buildWalletChallenge(input: IssueChallengeInput, now = new Date()): WalletAuthChallenge {
  const nonce = randomNonce();
  const expiresAt = new Date(now.getTime() + CHALLENGE_TTL_MS);
  const statement = "Sign in to Rpill. This signature does not authorize a blockchain transaction.";
  const message = [
    `${input.domain} wants you to sign in with your Ethereum account:`,
    input.walletAddress,
    "",
    statement,
    "",
    `URI: ${input.uri}`,
    `Version: 1`,
    `Chain ID: ${input.chainId}`,
    `Nonce: ${nonce}`,
    `Issued At: ${now.toISOString()}`,
    `Expiration Time: ${expiresAt.toISOString()}`,
  ].join("\n");

  return {
    id: crypto.randomUUID(), nonce, walletAddress: input.walletAddress, chainId: input.chainId,
    domain: input.domain, uri: input.uri, issuedAt: now.toISOString(), expiresAt: expiresAt.toISOString(), statement, message,
  };
}
