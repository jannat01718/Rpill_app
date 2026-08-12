import type { AuthRepository } from "@/server/repositories/contracts";
import type { AuthSession, WalletAuthChallenge } from "@/server/auth/types";
import { query, withTransaction } from "@/server/db/pool";

interface ChallengeRow {
  id: string; nonce: string; wallet_address: `0x${string}`; chain_id: string | number; domain: string | null; uri: string | null;
  issued_at: Date; expires_at: Date; message: string;
}

function challengeFromRow(row: ChallengeRow): WalletAuthChallenge {
  const lines = row.message.split("\n");
  const statement = lines.find((line) => line.startsWith("Sign in to Rpill")) ?? "Sign in to Rpill.";
  return {
    id: row.id, nonce: row.nonce, walletAddress: row.wallet_address, chainId: Number(row.chain_id),
    domain: row.domain ?? row.message.split(" wants you")[0] ?? "",
    uri: row.uri ?? "",
    issuedAt: row.issued_at.toISOString(), expiresAt: row.expires_at.toISOString(), statement, message: row.message,
  };
}

export class PostgresAuthRepository implements AuthRepository {
  async saveChallenge(challenge: WalletAuthChallenge): Promise<void> {
    await query(`INSERT INTO auth_challenges(id,wallet_address,chain_id,nonce,message,issued_at,expires_at,domain,uri)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)`, [challenge.id, challenge.walletAddress, challenge.chainId, challenge.nonce,
      challenge.message, challenge.issuedAt, challenge.expiresAt, challenge.domain, challenge.uri]);
  }

  async findChallenge(id: string): Promise<WalletAuthChallenge | null> {
    const result = await query<ChallengeRow>(`SELECT id,nonce,wallet_address,chain_id,domain,uri,issued_at,expires_at,message
      FROM auth_challenges WHERE id=$1 AND consumed_at IS NULL AND expires_at > now()`, [id]);
    return result.rows[0] ? challengeFromRow(result.rows[0]) : null;
  }

  async consumeChallenge(id: string): Promise<WalletAuthChallenge | null> {
    const result = await query<ChallengeRow>(`UPDATE auth_challenges SET consumed_at=now()
      WHERE id=$1 AND consumed_at IS NULL AND expires_at > now()
      RETURNING id,nonce,wallet_address,chain_id,domain,uri,issued_at,expires_at,message`, [id]);
    return result.rows[0] ? challengeFromRow(result.rows[0]) : null;
  }

  async saveSession(session: AuthSession, tokenHash: string): Promise<void> {
    await withTransaction(async (client) => {
      await client.query(`INSERT INTO wallet_identities(wallet_address,last_seen_at) VALUES($1,now()) ON CONFLICT DO NOTHING`, [session.walletAddress]);
      const wallet = await client.query<{ id: string }>(`UPDATE wallet_identities SET last_seen_at=now() WHERE lower(wallet_address)=lower($1) RETURNING id`, [session.walletAddress]);
      if (!wallet.rows[0]) throw new Error("Wallet identity could not be created or loaded.");
      await client.query(`INSERT INTO auth_sessions(id,wallet_identity_id,chain_id,token_hash,created_at,expires_at)
        VALUES($1,$2,$3,$4,$5,$6)`, [session.id, wallet.rows[0].id, session.chainId, tokenHash, session.createdAt, session.expiresAt]);
    });
  }

  async findSessionByTokenHash(tokenHash: string): Promise<AuthSession | null> {
    const result = await query<{ id: string; wallet_address: `0x${string}`; chain_id: number | string; created_at: Date; expires_at: Date }>(`
      SELECT s.id,w.wallet_address,s.chain_id,s.created_at,s.expires_at
      FROM auth_sessions s JOIN wallet_identities w ON w.id=s.wallet_identity_id
      WHERE s.token_hash=$1 AND s.revoked_at IS NULL AND s.expires_at > now() AND w.status='active'`, [tokenHash]);
    const row = result.rows[0];
    return row ? { id: row.id, walletAddress: row.wallet_address, chainId: Number(row.chain_id), createdAt: row.created_at.toISOString(), expiresAt: row.expires_at.toISOString() } : null;
  }

  async revokeSession(id: string): Promise<void> { await query("UPDATE auth_sessions SET revoked_at=now() WHERE id=$1 AND revoked_at IS NULL", [id]); }
}
