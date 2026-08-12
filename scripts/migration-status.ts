import "./load-local-env";
import { getMigrationStatus } from "../src/server/db/migrations";
import { closePgPool } from "../src/server/db/pool";

const migrationUrl = process.env.MIGRATION_DATABASE_URL?.trim();
if (migrationUrl) process.env.DATABASE_URL = migrationUrl;

getMigrationStatus()
  .then((status) => status.forEach((migration) => console.log(`${migration.pending ? "PENDING" : "APPLIED"} ${migration.name}`)))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => closePgPool());
