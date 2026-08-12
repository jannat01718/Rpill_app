export type ExecutionKind = "launch" | "trade" | "claim" | "release-vesting";
export type TradeExecutionSide = "buy" | "sell";
export interface WalletTransactionIntent {
  id:string;kind:ExecutionKind;chainId:number;from:`0x${string}`;to:`0x${string}`;data:`0x${string}`;valueRaw:string;createdAt:string;expiresAt:string;status:"prepared"|"submitted"|"confirmed"|"failed";transactionHash?:`0x${string}`;prerequisites?:readonly {to:`0x${string}`;data:`0x${string}`;valueRaw:string}[];
}
export interface LaunchIntentInput{launchId:string;}
export interface TradeIntentInput{chainId:number;symbol:string;side:TradeExecutionSide;amountRaw:string;slippageBps:number;}
export interface ClaimIntentInput{claimId:string;}
export interface ReleaseVestingIntentInput{scheduleId:string;}
export interface ExecutionReceiptInput{intentId:string;transactionHash:`0x${string}`;}
