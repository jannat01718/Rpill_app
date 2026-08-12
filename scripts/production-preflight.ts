import "./load-local-env";
import { getProductionReadinessIssues } from "../src/server/config/release";
import { query } from "../src/server/db/pool";
import { getMigrationStatus } from "../src/server/db/migrations";

async function main(){
  const issues=getProductionReadinessIssues();
  const blockers=issues.filter(v=>v.severity==="blocker");
  const warnings=issues.filter(v=>v.severity==="warning");
  if(blockers.length){
    console.error(JSON.stringify({ok:false,phase:"configuration",blockers:blockers.map(v=>v.code),warnings:warnings.map(v=>v.code)},null,2));
    process.exit(1);
  }
  await query("SELECT 1");
  const migrations=await getMigrationStatus();
  const pending=migrations.filter(v=>v.pending).map(v=>v.name);
  if(pending.length){
    console.error(JSON.stringify({ok:false,phase:"database",pendingMigrations:pending,warnings:warnings.map(v=>v.code)},null,2));
    process.exit(1);
  }
  console.log(JSON.stringify({ok:true,configuration:true,database:true,migrations:true,warnings:warnings.map(v=>v.code)},null,2));
}
main().catch(error=>{console.error(JSON.stringify({ok:false,phase:"preflight",error:error instanceof Error?error.message:String(error)},null,2));process.exit(1);});
