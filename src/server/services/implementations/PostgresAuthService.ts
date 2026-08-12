import { verifyMessage } from "viem";
import { ApiConflictError, ApiUnauthorizedError, ApiValidationError } from "@/server/api/errors";
import { buildWalletChallenge } from "@/server/auth/challenge";
import { createSessionToken, hashSessionToken, SESSION_TTL_MS } from "@/server/auth/sessionToken";
import type { AuthService } from "@/server/services/contracts";
import type { AuthRepository } from "@/server/repositories/contracts";
import type { AuthSession, IssueChallengeInput, VerifyChallengeInput } from "@/server/auth/types";
import { getRpillChainByChainId } from "@/config/chains";

export class PostgresAuthService implements AuthService {
  constructor(private readonly repository: AuthRepository) {}

  async issueChallenge(input: IssueChallengeInput) {
    if (!getRpillChainByChainId(input.chainId)) throw new ApiValidationError("Unsupported Rpill chainId.");
    const challenge = buildWalletChallenge(input);
    await this.repository.saveChallenge(challenge);
    return challenge;
  }

  async verifyChallenge(input: VerifyChallengeInput) {
    const pending = await this.repository.findChallenge(input.challengeId);
    if (!pending) throw new ApiUnauthorizedError("The wallet challenge is invalid, expired, or already used.");
    if (pending.walletAddress.toLowerCase() !== input.walletAddress.toLowerCase()) throw new ApiUnauthorizedError("The signature wallet does not match the challenge wallet.");

    const valid = await verifyMessage({ address: input.walletAddress, message: pending.message, signature: input.signature });
    if (!valid) throw new ApiUnauthorizedError("The wallet signature is invalid.");

    const consumed = await this.repository.consumeChallenge(input.challengeId);
    if (!consumed) throw new ApiConflictError("The wallet challenge was already consumed by another request.");

    const now = new Date();
    const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);
    const session: AuthSession = {
      id: crypto.randomUUID(), walletAddress: input.walletAddress, chainId: pending.chainId,
      createdAt: now.toISOString(), expiresAt: expiresAt.toISOString(),
    };
    const sessionToken = createSessionToken();
    await this.repository.saveSession(session, hashSessionToken(sessionToken));
    return { session, sessionToken };
  }
}
