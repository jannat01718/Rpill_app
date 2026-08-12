import "./load-local-env";
import { closePgPool, query } from "../src/server/db/pool";
import { getMigrationStatus } from "../src/server/db/migrations";
import { resolveConfiguredModulePath } from "../src/server/config/modulePath";
import { existsSync } from "node:fs";

async function main(){
  const db=await query<{database:string;user_name:string;ssl:boolean}>(`
    SELECT current_database() database, current_user user_name,
      COALESCE((SELECT ssl FROM pg_stat_ssl WHERE pid=pg_backend_pid()),false) ssl
  `);
  const pgcrypto=await query<{installed:boolean}>(`SELECT EXISTS(SELECT 1 FROM pg_extension WHERE extname='pgcrypto') installed`);
  const migrations=await getMigrationStatus();
  const pending=migrations.filter(m=>m.pending).map(m=>m.name);
  const modules=[
    ["RPILL_CONTRACT_EXECUTION_MODULE",process.env.RPILL_CONTRACT_EXECUTION_MODULE],
    ["RPILL_CHAIN_PROJECTOR_MODULE",process.env.RPILL_CHAIN_PROJECTOR_MODULE],
  ] as const;
  const moduleChecks=modules.map(([name,value])=>({name,configured:Boolean(value?.trim()),exists:value?.trim()?existsSync(resolveConfiguredModulePath(value,name)):false}));
  const storageNames=["RPILL_STORAGE_ENDPOINT","RPILL_STORAGE_BUCKET","RPILL_STORAGE_REGION","RPILL_STORAGE_ACCESS_KEY_ID","RPILL_STORAGE_SECRET_ACCESS_KEY"] as const;
  const storageMissing=storageNames.filter(name=>!process.env[name]?.trim());

  console.log(JSON.stringify({
    database:db.rows[0],
    pgcryptoInstalled:Boolean(pgcrypto.rows[0]?.installed),
    migrations:{total:migrations.length,pending},
    modules:moduleChecks,
    storage:{configured:storageMissing.length===0,missing:storageMissing},
  },null,2));

  if(!db.rows[0]?.ssl) throw new Error("Database connection is not using SSL.");
  if(!pgcrypto.rows[0]?.installed) throw new Error("pgcrypto extension is not installed. Run npm run db:migrate.");
  if(pending.length) throw new Error(`Pending migrations: ${pending.join(", ")}`);
  if(moduleChecks.some(item=>item.configured&&!item.exists)) throw new Error("One or more configured integration module paths do not exist.");
  if(storageMissing.length) console.warn(`Storage is not fully configured: ${storageMissing.join(", ")}`);
}

main().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>closePgPool());
