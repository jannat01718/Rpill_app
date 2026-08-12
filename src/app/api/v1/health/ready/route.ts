import { NextResponse } from "next/server";
import { query } from "@/server/db/pool";
import { getMigrationStatus } from "@/server/db/migrations";
import { getProductionReadinessIssues } from "@/server/config/release";

export async function GET(){
  const production = process.env.NODE_ENV === "production";
  const envIssues = production ? getProductionReadinessIssues() : [];
  const blockers = envIssues.filter(issue=>issue.severity==="blocker");
  try{
    await query("SELECT 1");
    const migrations=await getMigrationStatus();
    const pending=migrations.filter(m=>m.pending).map(m=>m.name);
    const ok=blockers.length===0&&pending.length===0;
    return NextResponse.json({ok,database:true,pendingMigrations:pending,configurationBlockers:blockers.map(v=>v.code)},{status:ok?200:503,headers:{"Cache-Control":"no-store"}});
  }catch{
    return NextResponse.json({ok:false,database:false,pendingMigrations:[],configurationBlockers:blockers.map(v=>v.code),error:"Database unavailable"},{status:503,headers:{"Cache-Control":"no-store"}});
  }
}
