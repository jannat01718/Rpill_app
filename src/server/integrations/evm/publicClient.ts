import { createPublicClient, http } from "viem";
import { getRpillChainByChainId } from "@/config/chains";
import { BackendUnavailableError } from "@/server/api/errors";
function rpcUrl(chainId:number):string|undefined{if(chainId===11155111)return process.env.RPILL_RPC_URL_SEPOLIA?.trim()||process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL?.trim();if(chainId===4663)return process.env.RPILL_RPC_URL_ROBINHOOD?.trim()||process.env.NEXT_PUBLIC_ROBINHOOD_RPC_URL?.trim();if(chainId===8453)return process.env.RPILL_RPC_URL_BASE?.trim()||process.env.NEXT_PUBLIC_BASE_RPC_URL?.trim();return undefined;}
export function getServerPublicClient(chainId:number):any{const meta=getRpillChainByChainId(chainId);if(!meta)throw new Error(`Unsupported Rpill chain ${chainId}.`);const url=rpcUrl(chainId)||meta.rpcUrl;if(!url)throw new BackendUnavailableError(`RPC URL for chain ${chainId}`);return createPublicClient({chain:meta.chain,transport:http(url)});}
