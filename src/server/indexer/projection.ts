import { pathToFileURL } from "node:url";
import type { IndexedChainEvent } from "./types";
import { query } from "@/server/db/pool";
import { resolveConfiguredModulePath } from "@/server/config/modulePath";
export interface ProjectionDb { query<T extends Record<string,unknown>=Record<string,unknown>>(text:string,values?:readonly unknown[]):Promise<readonly T[]>; }
export interface ChainProjectionModule { project(events:readonly IndexedChainEvent[],db:ProjectionDb):Promise<void>; }
let cached:ChainProjectionModule|null|undefined;
export async function getChainProjectionModule():Promise<ChainProjectionModule|null>{if(cached!==undefined)return cached;const modulePath=process.env.RPILL_CHAIN_PROJECTOR_MODULE?.trim();if(!modulePath){cached=null;return null;}const mod=await import(pathToFileURL(resolveConfiguredModulePath(modulePath,"RPILL_CHAIN_PROJECTOR_MODULE")).href) as {createChainProjectionModule?:()=>Promise<ChainProjectionModule>|ChainProjectionModule;default?:unknown};const instance=typeof mod.createChainProjectionModule==="function"?await mod.createChainProjectionModule():mod.default;if(!instance||typeof(instance as ChainProjectionModule).project!=="function")throw new Error("RPILL_CHAIN_PROJECTOR_MODULE must export createChainProjectionModule() or a default projector.");cached=instance as ChainProjectionModule;return cached;}
export const projectionDb:ProjectionDb={async query<T extends Record<string,unknown>>(text:string,values?:readonly unknown[]){const result=await query<T>(text,values as unknown[]|undefined);return result.rows;}};
