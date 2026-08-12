import type { IdempotencyRecord, IdempotencyStore, IdempotentOperation } from "./idempotency";
import { query } from "@/server/db/pool";

export class PostgresIdempotencyStore implements IdempotencyStore {
  async find<T>(key: string, subject: string, operation: IdempotentOperation): Promise<IdempotencyRecord<T> | null> {
    const result = await query<{
      idempotency_key: string; subject: string; operation: IdempotentOperation; request_hash: string;
      response_json: T | null; created_at: Date; expires_at: Date;
    }>(`SELECT idempotency_key, subject, operation, request_hash, response_json, created_at, expires_at
       FROM idempotency_records
       WHERE idempotency_key=$1 AND subject=$2 AND operation=$3 AND expires_at > now()`, [key, subject, operation]);
    const row = result.rows[0];
    if (!row) return null;
    return {
      key: row.idempotency_key, subject: row.subject, operation: row.operation, requestHash: row.request_hash,
      ...(row.response_json === null ? {} : { response: row.response_json }),
      createdAt: row.created_at.toISOString(), expiresAt: row.expires_at.toISOString(),
    };
  }

  async reserve(input: Omit<IdempotencyRecord, "createdAt">): Promise<boolean> {
    const result = await query(`INSERT INTO idempotency_records(idempotency_key, subject, operation, request_hash, response_json, expires_at)
      VALUES($1,$2,$3,$4,$5,$6)
      ON CONFLICT (idempotency_key, subject, operation) DO NOTHING`, [
      input.key, input.subject, input.operation, input.requestHash, input.response ?? null, input.expiresAt,
    ]);
    return result.rowCount === 1;
  }

  async complete<T>(key: string, subject: string, operation: IdempotentOperation, response: T): Promise<void> {
    await query(`UPDATE idempotency_records SET response_json=$4::jsonb
      WHERE idempotency_key=$1 AND subject=$2 AND operation=$3`, [key, subject, operation, JSON.stringify(response)]);
  }
}

let singleton: PostgresIdempotencyStore | null = null;
export function getPostgresIdempotencyStore(): PostgresIdempotencyStore {
  return singleton ??= new PostgresIdempotencyStore();
}
