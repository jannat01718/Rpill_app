import { createPublicClient, http } from "viem";
import { BackendUnavailableError } from "@/server/api/errors";
import { getRpillChainByChainId, rpillChainMetadata } from "@/config/chains";
import type { IndexerSource } from "./source";
import type { IndexedChainEvent } from "./types";
import { query } from "@/server/db/pool";

interface WatchChainConfig { addresses: readonly `0x${string}`[]; confirmations: number; rpcUrl?: string; }
type WatchConfig = Record<string, WatchChainConfig>;

function rpcEnv(chainId:number): string | undefined {
  if(chainId===11155111)return process.env.RPILL_RPC_URL_SEPOLIA?.trim()||process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL?.trim();
  if(chainId===4663)return process.env.RPILL_RPC_URL_ROBINHOOD?.trim()||process.env.NEXT_PUBLIC_ROBINHOOD_RPC_URL?.trim();
  if(chainId===8453)return process.env.RPILL_RPC_URL_BASE?.trim()||process.env.NEXT_PUBLIC_BASE_RPC_URL?.trim();
  return undefined;
}
function loadWatchConfig():WatchConfig{
  const raw=process.env.RPILL_INDEXER_WATCH_CONFIG_JSON?.trim();if(!raw)throw new BackendUnavailableError("indexer watch configuration");
  let parsed:unknown;try{parsed=JSON.parse(raw);}catch{throw new Error("RPILL_INDEXER_WATCH_CONFIG_JSON must be valid JSON.");}
  if(!parsed||typeof parsed!=="object")throw new Error("RPILL_INDEXER_WATCH_CONFIG_JSON must be an object keyed by chain ID.");
  const out:WatchConfig={};
  for(const [key,value] of Object.entries(parsed as Record<string,unknown>)){
    if(!value||typeof value!=="object")throw new Error(`Indexer watch config ${key} must be an object.`);
    const item=value as {addresses?:unknown;confirmations?:unknown;rpcUrl?:unknown};
    if(!Array.isArray(item.addresses)||!item.addresses.length||item.addresses.some(v=>typeof v!=="string"||!/^0x[0-9a-fA-F]{40}$/.test(v)))throw new Error(`Indexer watch config ${key} requires one or more valid addresses.`);
    const confirmations=Number(item.confirmations??12);if(!Number.isInteger(confirmations)||confirmations<0||confirmations>10_000)throw new Error(`Indexer watch config ${key} has invalid confirmations.`);
    if(item.rpcUrl!==undefined){if(typeof item.rpcUrl!=="string")throw new Error(`Indexer watch config ${key} rpcUrl must be a URL string.`);new URL(item.rpcUrl);}
    out[key]={addresses:item.addresses as `0x${string}`[],confirmations,...(typeof item.rpcUrl==="string"?{rpcUrl:item.rpcUrl}: {})};
  }
  return out;
}

export class ViemRpcIndexerSource implements IndexerSource {
  private readonly config=loadWatchConfig();
  private client(chainId:number):any{
    const meta=getRpillChainByChainId(chainId);if(!meta)throw new Error(`Unsupported chain ${chainId}.`);
    const cfg=this.config[String(chainId)];if(!cfg)throw new BackendUnavailableError(`indexer watch configuration for chain ${chainId}`);
    const url=cfg.rpcUrl||rpcEnv(chainId)||rpillChainMetadata.find(c=>c.chainId===chainId)?.rpcUrl;if(!url)throw new BackendUnavailableError(`RPC URL for chain ${chainId}`);
    return createPublicClient({chain:meta.chain,transport:http(url)});
  }
  async getFinalizedHead(chainId:number):Promise<bigint>{const cfg=this.config[String(chainId)];if(!cfg)throw new BackendUnavailableError(`indexer watch configuration for chain ${chainId}`);const head=await this.client(chainId).getBlockNumber() as bigint;const depth=BigInt(cfg.confirmations);return head>depth?head-depth:0n;}
  async getBlockHash(chainId:number,blockNumber:bigint):Promise<`0x${string}`>{const block=await this.client(chainId).getBlock({blockNumber});if(!block.hash)throw new Error(`Block ${blockNumber} on chain ${chainId} has no hash.`);return block.hash;}
  async getEvents(chainId:number,fromBlock:bigint,toBlock:bigint):Promise<readonly IndexedChainEvent[]>{const cfg=this.config[String(chainId)];if(!cfg)throw new BackendUnavailableError(`indexer watch configuration for chain ${chainId}`);const targets=await query<{curve_address:`0x${string}`|null;vesting_vault_address:`0x${string}`|null}>(`SELECT curve_address,vesting_vault_address FROM tokens WHERE chain_id=$1 AND (curve_address IS NOT NULL OR vesting_vault_address IS NOT NULL)`,[chainId]);const dynamic=targets.rows.flatMap(row=>[row.curve_address,row.vesting_vault_address]).filter((value):value is `0x${string}`=>Boolean(value));const addresses=[...new Set([...cfg.addresses,...dynamic])];const logs=await this.client(chainId).getLogs({address:addresses,fromBlock,toBlock});const observedAt=new Date().toISOString();return logs.map((log:any)=>({chainId,blockNumber:log.blockNumber??0n,blockHash:log.blockHash,transactionHash:log.transactionHash,logIndex:Number(log.logIndex??0),address:log.address,topic0:(log.topics?.[0]??"0x") as `0x${string}`,payload:{topics:log.topics??[],data:log.data??"0x"},finality:"finalized" as const,observedAt}));}
}
export function createViemRpcIndexerSource():IndexerSource{return new ViemRpcIndexerSource();}
