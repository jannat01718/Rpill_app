"use client";

import { useState } from "react";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import { HttpWalletExecutionAdapter } from "@/features/execution";
import { useRpillWallet } from "@/features/wallet";
import type { FeeClaim, RewardVault } from "../types";
import { formatEth, formatTokenAmount } from "../format";

export function FeeClaimsPanel({ claims, vaults }: { claims: readonly FeeClaim[]; vaults: readonly RewardVault[] }) {
  const wallet=useRpillWallet();
  const [busy,setBusy]=useState<string|null>(null);
  const [message,setMessage]=useState<string|null>(null);
  async function claimFee(claim:FeeClaim){if(!wallet.address){await wallet.connect();return;}setBusy(claim.id);setMessage(null);try{const adapter=new HttpWalletExecutionAdapter(await wallet.getProvider(),wallet.address);const result=await adapter.executeClaim({claimId:claim.id},claim.chainId);setMessage(`Claim submitted: ${result.transactionHash??"waiting for confirmation"}`);}catch(error){setMessage(error instanceof Error?error.message:"Fee claim failed.");}finally{setBusy(null);}}
  return (
    <div className="grid min-w-0 gap-4">
      <Card>
        <CardHeader>
          <CardTitle>ETH fee claims</CardTitle>
          <CardDescription>Creator, referral and approved campaign earnings from the active rewards ledger.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 xl:grid-cols-3">
          {claims.map((claim) => (
            <article key={claim.id} className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-[0.875rem] border border-border bg-[#0d0e10] p-3.5 sm:p-4">
              <div className="min-w-0">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-text-primary">{claim.label}</h3>
                  <Badge tone={claim.settlementAvailable ? "success" : "warning"}>{claim.settlementAvailable ? "Ready" : "Unavailable"}</Badge>
                </div>
                <p className="mt-2 text-xl font-bold tabular-nums text-text-primary">{formatEth(claim.amountEth)}</p>
                <p className="mt-1 truncate text-xs text-text-secondary">Source: {claim.sourceVault}</p>
              </div>
              <Button size="compact" className="w-[7.5rem] shrink-0 whitespace-normal px-2 text-center leading-4 sm:w-[9.5rem]" loading={busy===claim.id} disabled={!claim.settlementAvailable||Boolean(busy)} onClick={()=>void claimFee(claim)}>
                {claim.settlementAvailable ? "Claim" : "Unavailable"}
              </Button>
            </article>
          ))}
          {!claims.length?<p className="text-sm text-text-secondary">No pending on-chain ETH fee claims are available.</p>:null}
          {message?<p className="text-xs text-text-secondary xl:col-span-3" role="status">{message}</p>:null}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Reward vaults</CardTitle><CardDescription>Reward vault balances and settlement status.</CardDescription></CardHeader>
        <CardContent className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {vaults.map((vault) => (
            <article key={vault.id} className="min-w-0 rounded-[0.875rem] border border-border bg-[#0d0e10] p-3.5">
              <p className="text-sm font-semibold text-text-primary">{vault.label}</p>
              <p className="mt-2 text-lg font-bold tabular-nums text-text-primary">{vault.asset === "ETH" ? formatEth(vault.balance) : `${formatTokenAmount(vault.balance)} USDC`}</p>
              <p className="mt-1 text-xs leading-5 text-text-secondary">{vault.purpose}</p>
            </article>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
