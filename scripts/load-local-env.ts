import { existsSync,readFileSync } from "node:fs";
import { resolve } from "node:path";

for(const filename of [".env.local",".env"]){
  const file=resolve(process.cwd(),filename);
  if(!existsSync(file))continue;
  for(const sourceLine of readFileSync(file,"utf8").split(/\r?\n/)){
    const line=sourceLine.trim();
    if(!line||line.startsWith("#"))continue;
    const separator=line.indexOf("=");
    if(separator<1)continue;
    const key=line.slice(0,separator).trim();
    let value=line.slice(separator+1).trim();
    if((value.startsWith('"')&&value.endsWith('"'))||(value.startsWith("'")&&value.endsWith("'")))value=value.slice(1,-1);
    if(!(key in process.env))process.env[key]=value;
  }
}
