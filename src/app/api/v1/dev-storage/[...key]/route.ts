import fs from "node:fs/promises";
import path from "node:path";
import { query } from "@/server/db/pool";

export async function GET(_request:Request,context:{params:Promise<{key:string[]}>}){
  if(process.env.NODE_ENV==="production")return new Response("Not found",{status:404});
  const root=process.env.RPILL_LOCAL_STORAGE_DIR?.trim();if(!root)return new Response("Storage is not configured",{status:503});
  const {key:parts}=await context.params;if(!parts.length||parts.some(part=>!part||part===".."||part.includes("/")||part.includes("\\")))return new Response("Invalid key",{status:400});
  const key=parts.join("/");const rootPath=path.resolve(root);const target=path.resolve(rootPath,key);if(!target.startsWith(`${rootPath}${path.sep}`))return new Response("Invalid key",{status:400});
  const metadata=await query<{content_type:string}>("SELECT content_type FROM stored_objects WHERE object_key=$1",[key]);if(!metadata.rows[0])return new Response("Not found",{status:404});
  try{const body=await fs.readFile(target);return new Response(body,{headers:{"content-type":metadata.rows[0].content_type,"cache-control":"public, max-age=3600","x-content-type-options":"nosniff"}});}catch{return new Response("Not found",{status:404});}
}
