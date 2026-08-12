import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from "pg";
import { BackendUnavailableError } from "@/server/api/errors";
import { assertServerOnly } from "@/server/config/env";

let pool: Pool | null = null;

function positiveInt(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function getPgPool(): Pool {
  assertServerOnly();
  if (pool) return pool;
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) throw new BackendUnavailableError("PostgreSQL DATABASE_URL");

  const sslMode = (process.env.DATABASE_SSL_MODE ?? "prefer").toLowerCase();
  const ssl =
    sslMode === "disable"
      ? false
      : sslMode === "require"
        ? { rejectUnauthorized: false }
        : sslMode === "verify-ca" || sslMode === "verify-full"
          ? { rejectUnauthorized: true }
          : undefined;

  pool = new Pool({
    connectionString,
    max: positiveInt(process.env.DATABASE_POOL_MAX, 10),
    idleTimeoutMillis: positiveInt(process.env.DATABASE_IDLE_TIMEOUT_MS, 30_000),
    connectionTimeoutMillis: positiveInt(process.env.DATABASE_CONNECT_TIMEOUT_MS, 5_000),
    ...(ssl === undefined ? {} : { ssl }),
    application_name: "rpill-web",
  });
  pool.on("error", (error) => console.error("Unexpected PostgreSQL pool error", error));
  return pool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(text: string, values: readonly unknown[] = []): Promise<QueryResult<T>> {
  return getPgPool().query<T>(text, [...values]);
}

export async function withTransaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPgPool().connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

export async function closePgPool(): Promise<void> {
  const active = pool;
  pool = null;
  if (active) await active.end();
}
