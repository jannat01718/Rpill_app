import { NextResponse } from "next/server";
import { query } from "@/server/db/pool";
import { getMigrationStatus } from "@/server/db/migrations";
import { getBackendCapabilitySnapshot } from "@/server/config/env";

export async function GET(){
  const capabilities=getBackendCapabilitySnapshot();
  const required={
    database:capabilities.database,
    indexer:capabilities.indexer,
    objectStorage:capabilities.objectStorage,
    tokenFactory:capabilities.tokenFactory,
    bondingCurve:capabilities.bondingCurve,
    dexExecution:capabilities.dexExecution,
    claimsSettlement:capabilities.claimsSettlement,
  };
  const missing=Object.entries(required).filter(([,ok])=>!ok).map(([name])=>name);
  try{
    await query("SELECT 1");
    const migrations=await getMigrationStatus();
    const pending=migrations.filter(m=>m.pending).map(m=>m.name);
    const ok=pending.length===0&&missing.length===0;
    return NextResponse.json({
      ok,
      profile:"hosted-sepolia-test",
      database:true,
      pendingMigrations:pending,
      missingRequiredCapabilities:missing,
      optionalCapabilities:{realtime:capabilities.realtime,socialVerification:capabilities.socialVerification,priceOracle:capabilities.priceOracle},
      productionCertified:false,
    },{status:ok?200:503,headers:{"Cache-Control":"no-store"}});
  }catch{
    return NextResponse.json({ok:false,profile:"hosted-sepolia-test",database:false,pendingMigrations:[],missingRequiredCapabilities:missing,productionCertified:false,error:"Database unavailable"},{status:503,headers:{"Cache-Control":"no-store"}});
  }
}
