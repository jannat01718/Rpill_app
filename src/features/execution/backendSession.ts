import { rpillApiFetch, RpillApiClientError } from "@/lib/api/rpillApiClient";
import type { Eip1193RequestProvider } from "@/features/wallet/networkSwitch";
import { switchOrAddInjectedChain } from "@/features/wallet/networkSwitch";
import { getRpillChainByNetworkId, RPILL_CHAIN_IDS } from "@/config/chains";

interface Challenge {
  id: string;
  walletAddress: `0x${string}`;
  chainId: number;
  message: string;
}

interface Session {
  id: string;
  walletAddress: `0x${string}`;
  chainId: number;
  expiresAt: string;
}

async function ensureSepolia(provider: Eip1193RequestProvider): Promise<number> {
  const currentHex = await provider.request({ method: "eth_chainId" });
  const current =
    typeof currentHex === "string"
      ? Number.parseInt(currentHex, 16)
      : Number(currentHex);

  if (current === RPILL_CHAIN_IDS.sepolia) {
    return current;
  }

  const sepolia = getRpillChainByNetworkId("sepolia");

  await switchOrAddInjectedChain(provider, sepolia);

  const afterHex = await provider.request({ method: "eth_chainId" });
  const after =
    typeof afterHex === "string"
      ? Number.parseInt(afterHex, 16)
      : Number(afterHex);

  if (after !== RPILL_CHAIN_IDS.sepolia) {
    throw new Error(
      `Wallet network switch failed. Expected Sepolia (${RPILL_CHAIN_IDS.sepolia}), received ${after}.`
    );
  }

  return after;
}

export async function ensureBackendWalletSession(
  provider: Eip1193RequestProvider,
  walletAddress: `0x${string}`,
  _chainId: number
): Promise<Session> {
  const chainId = await ensureSepolia(provider);

  try {
    const existing = await rpillApiFetch<Session>("/api/v1/auth/session");

    if (
      existing.walletAddress.toLowerCase() === walletAddress.toLowerCase() &&
      existing.chainId === chainId
    ) {
      return existing;
    }
  } catch (error) {
    if (
      !(error instanceof RpillApiClientError) ||
      !["authentication_required", "unauthorized", "session_invalid"].includes(
        error.code
      )
    ) {
      throw error;
    }
  }

  let challenge: Challenge;

  try {
    challenge = await rpillApiFetch<Challenge>("/api/v1/auth/nonce", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ walletAddress, chainId }),
    });
  } catch (error) {
    if (error instanceof RpillApiClientError) {
      throw new Error(
        `Wallet authentication failed at nonce step: ${error.code} (${error.status}) - ${error.message}`
      );
    }
    throw error;
  }

  let signature: unknown;

  try {
    signature = await provider.request({
      method: "personal_sign",
      params: [challenge.message, walletAddress],
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Wallet signature request failed.";
    throw new Error(`Wallet signing failed: ${message}`);
  }

  if (typeof signature !== "string" || !signature.startsWith("0x")) {
    throw new Error("Wallet did not return a valid sign-in signature.");
  }

  try {
    const verified = await rpillApiFetch<{ session: Session }>(
      "/api/v1/auth/verify",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          challengeId: challenge.id,
          walletAddress,
          signature,
        }),
      }
    );

    return verified.session;
  } catch (error) {
    if (error instanceof RpillApiClientError) {
      throw new Error(
        `Wallet authentication failed at verify step: ${error.code} (${error.status}) - ${error.message}`
      );
    }
    throw error;
  }
}
