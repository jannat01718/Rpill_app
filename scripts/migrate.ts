import "./load-local-env";
import { runMigrations } from "../src/server/db/migrations";
import { validateServerEnvironment } from "../src/server/config/env";
import { closePgPool } from "../src/server/db/pool";

const migrationUrl = process.env.MIGRATION_DATABASE_URL?.trim();
if (migrationUrl) process.env.DATABASE_URL = migrationUrl;

validateServerEnvironment();

runMigrations()
  .then((status) => {
    for (const item of status) {
      console.log(`${item.pending ? "PENDING" : "APPLIED"} ${item.name}${item.appliedAt ? ` @ ${item.appliedAt}` : ""}`);
    }
    if (status.some((item) => item.pending)) process.exitCode = 1;
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => closePgPool());
