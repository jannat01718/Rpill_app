import { formatUnits } from "viem";
import deployment from "../../../../contracts/deployments/sepolia.json";
import { RPILL_CHAIN_IDS } from "@/config/chains";
import { getServerPublicClient } from "./publicClient";
const ABI=[{type:"function",name:"ethUsdPriceE18",stateMutability:"view",inputs:[],outputs:[{name:"priceE18",type:"uint256"}]}] as const;
export async function getVerifiedEthUsdPrice(chainId:number):Promise<{raw:bigint;value:number}>{if(chainId!==RPILL_CHAIN_IDS.sepolia)throw new Error(`No verified Rpill ETH/USD oracle is registered for chain ${chainId}.`);const raw=await getServerPublicClient(chainId).readContract({address:deployment.priceOracle as `0x${string}`,abi:ABI,functionName:"ethUsdPriceE18"}) as bigint;const value=Number(formatUnits(raw,18));if(raw<=0n||!Number.isFinite(value)||value<=0)throw new Error("The verified ETH/USD oracle returned an invalid price.");return{raw,value};}
