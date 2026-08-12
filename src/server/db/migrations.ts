import fs from "node:fs/promises";
import path from "node:path";
import { getPgPool } from "./pool";

const LOCK_NAME = "rpill:migrations:v1";

export interface MigrationStatus { name: string; appliedAt?: string; pending: boolean; }

async function migrationFiles(): Promise<string[]> {
  const directory = path.join(process.cwd(), "src/server/db/migrations");
  return (await fs.readdir(directory)).filter((name) => /^\d+_[a-z0-9_-]+\.sql$/i.test(name)).sort();
}

async function ensureMigrationTable(): Promise<void> {
  await getPgPool().query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now(),
      sha256 text NOT NULL
    )
  `);
}

async function sha256(text: string): Promise<string> {
  const { createHash } = await import("node:crypto");
  return createHash("sha256").update(text).digest("hex");
}

export async function getMigrationStatus(): Promise<MigrationStatus[]> {
  await ensureMigrationTable();
  const files = await migrationFiles();
  const applied = await getPgPool().query<{ name: string; applied_at: Date }>("SELECT name, applied_at FROM schema_migrations");
  const map = new Map(applied.rows.map((row) => [row.name, row.applied_at.toISOString()]));
  return files.map((name) => ({ name, appliedAt: map.get(name), pending: !map.has(name) }));
}

export async function runMigrations(): Promise<MigrationStatus[]> {
  const pool = getPgPool();
  const client = await pool.connect();
  try {
    await client.query("SELECT pg_advisory_lock(hashtext($1))", [LOCK_NAME]);
    await client.query(`CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now(), sha256 text NOT NULL)`);
    const directory = path.join(process.cwd(), "src/server/db/migrations");
    for (const name of await migrationFiles()) {
      const body = await fs.readFile(path.join(directory, name), "utf8");
      const digest = await sha256(body);
      const existing = await client.query<{ sha256: string }>("SELECT sha256 FROM schema_migrations WHERE name=$1", [name]);
      if (existing.rowCount) {
        if (existing.rows[0]!.sha256 !== digest) throw new Error(`Applied migration ${name} was modified after execution.`);
        continue;
      }
      await client.query(body);
      await client.query("INSERT INTO schema_migrations(name, sha256) VALUES($1,$2)", [name, digest]);
    }
  } finally {
    await client.query("SELECT pg_advisory_unlock(hashtext($1))", [LOCK_NAME]).catch(() => undefined);
    client.release();
  }
  return getMigrationStatus();
}
