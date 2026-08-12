import type { Abi } from "viem";
import type { ClaimIntentInput, ExecutionKind, ExecutionReceiptInput, LaunchIntentInput, ReleaseVestingIntentInput, TradeExecutionSide, TradeIntentInput, WalletTransactionIntent } from "@/contracts/execution";
export type { ClaimIntentInput, ExecutionKind, ExecutionReceiptInput, LaunchIntentInput, ReleaseVestingIntentInput, TradeExecutionSide, TradeIntentInput, WalletTransactionIntent } from "@/contracts/execution";

export interface ContractCallSpec {
  chainId: number;
  to: `0x${string}`;
  abi: Abi;
  functionName: string;
  args?: readonly unknown[];
  valueRaw?: bigint;
  prerequisites?: readonly ContractCallSpec[];
}

export interface ContractExecutionModule {
  buildLaunchCall(input: {
    walletAddress: `0x${string}`;
    launchId: string;
    chainId: number;
    name: string;
    symbol: string;
    mode: "fair" | "creator";
    creatorAllocationBps: number;
    creatorFeeBps: number;
    maxWalletProtection: boolean;
    initialPurchaseRaw: bigint;
  }): Promise<ContractCallSpec> | ContractCallSpec;
  buildTradeCall(input: { walletAddress: `0x${string}`; referrerAddress: `0x${string}`; chainId: number; symbol: string; tokenAddress: `0x${string}`; curveAddress: `0x${string}`; side: TradeExecutionSide; amountRaw: bigint; slippageBps: number }): Promise<ContractCallSpec> | ContractCallSpec;
  buildClaimCall(input: { walletAddress: `0x${string}`; claimId: string; chainId: number; sourceContractAddress: `0x${string}` }): Promise<ContractCallSpec> | ContractCallSpec;
  buildReleaseVestingCall?(input: { walletAddress: `0x${string}`; scheduleId: string; chainId: number; vaultAddress: `0x${string}` }): Promise<ContractCallSpec> | ContractCallSpec;
}
