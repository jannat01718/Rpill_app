import "./load-local-env";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import { IndexerWorker } from "../src/server/workers/IndexerWorker";
import type { IndexerSource, IndexerSourceModule } from "../src/server/indexer/source";
import { createViemRpcIndexerSource } from "../src/server/indexer/ViemRpcIndexerSource";
import { RPILL_CHAIN_IDS } from "../src/config/chains";
import { closePgPool } from "../src/server/db/pool";
import { configuredIndexerChainIds } from "../src/server/indexer/configuredChains";

async function resolveSource():Promise<IndexerSource>{
  const modulePath=process.env.RPILL_INDEXER_ADAPTER_MODULE?.trim();
  if(modulePath){const mod=await import(pathToFileURL(modulePath).href) as IndexerSourceModule;if(typeof mod.createIndexerSource!=="function")throw new Error("Indexer adapter module must export createIndexerSource().");return mod.createIndexerSource();}
  if(process.env.RPILL_INDEXER_WATCH_CONFIG_JSON?.trim())return createViemRpcIndexerSource();
  throw new Error("Configure RPILL_INDEXER_ADAPTER_MODULE or RPILL_INDEXER_WATCH_CONFIG_JSON.");
}
async function main(){const source=await resolveSource();const holder=`${process.pid}:${randomUUID()}`;const custom=Boolean(process.env.RPILL_INDEXER_ADAPTER_MODULE?.trim());const chainIds=custom?Object.values(RPILL_CHAIN_IDS):configuredIndexerChainIds(process.env.RPILL_INDEXER_WATCH_CONFIG_JSON,Object.values(RPILL_CHAIN_IDS));for(const chainId of chainIds){const start=BigInt(process.env[`RPILL_INDEXER_START_BLOCK_${chainId}`]??"1");const worker=new IndexerWorker(source,{chainId,startBlock:start,holderId:holder});const result=await worker.runOnce();console.log(chainId,result??"lease-held");}}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>closePgPool());
