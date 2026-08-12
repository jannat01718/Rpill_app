import { NextResponse } from "next/server";
export async function GET(){
  return NextResponse.json({ok:true,service:"rpill-api",status:"live"},{status:200,headers:{"Cache-Control":"no-store"}});
}
