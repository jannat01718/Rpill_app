"use client";

import { useState } from "react";
import { Badge, Button, Card, Progress } from "@/components/ui";
import { HttpWalletExecutionAdapter } from "@/features/execution";
import { useRpillWallet } from "@/features/wallet";
import { getVestingSnapshot } from "@/domain/vesting";
import { formatAccountDate, formatAccountNumber } from "../format";
import type { AccountVestingRecord } from "../types";

export function VestingSchedules({ records, snapshotAtIso }: { records: readonly AccountVestingRecord[]; snapshotAtIso: string }) {
  const wallet=useRpillWallet();
  const [busy,setBusy]=useState<string|null>(null);
  const [message,setMessage]=useState<string|null>(null);
  async function release(record:AccountVestingRecord){if(!wallet.address){await wallet.connect();return;}setBusy(record.id);setMessage(null);try{const adapter=new HttpWalletExecutionAdapter(await wallet.getProvider(),wallet.address);const result=await adapter.executeReleaseVesting({scheduleId:record.id},record.chainId);setMessage(`Vesting release submitted: ${result.transactionHash??"waiting for confirmation"}`);}catch(error){setMessage(error instanceof Error?error.message:"Vesting release failed.");}finally{setBusy(null);}}
  const snapshotAt = Date.parse(snapshotAtIso);
  return (
    <div className="grid min-w-0 gap-4" data-testid="vesting-schedules">
      {records.map((record) => {
        const vesting = getVestingSnapshot(record.schedule, snapshotAt, record.alreadyReleasedVestedTokens);
        const stillInVault = Math.max(0, vesting.vestedTokens - record.alreadyReleasedVestedTokens);
        return (
          <Card key={record.id} className="min-w-0 p-4 sm:p-5">
            <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="text-base font-semibold text-text-secondary">{record.tokenName} · ${record.symbol}</h3><Badge tone="primary">Creator vesting</Badge></div><p className="mt-1 text-xs text-text-secondary">20% launch unlock · 80% linear vest over {vesting.durationDays} days</p></div>
              <p className="shrink-0 text-xs text-text-muted">Ends {formatAccountDate(new Date(vesting.endTimestampMs).toISOString())}</p>
            </div>
            <div className="mt-4 grid min-w-0 grid-cols-2 gap-3 lg:grid-cols-4">
              <div><p className="text-xs text-text-muted">Total allocation</p><p className="mt-1 break-words text-sm font-semibold tabular-nums text-text-secondary">{formatAccountNumber(vesting.allocationTokens, 0)}</p></div>
              <div><p className="text-xs text-text-muted">Launch unlock</p><p className="mt-1 break-words text-sm font-semibold tabular-nums text-text-secondary">{formatAccountNumber(vesting.immediateUnlockTokens, 0)}</p></div>
              <div><p className="text-xs text-text-muted">Still in vault</p><p className="mt-1 break-words text-sm font-semibold tabular-nums text-text-secondary">{formatAccountNumber(stillInVault, 0)}</p></div>
              <div><p className="text-xs text-text-muted">Available now</p><p className="mt-1 break-words text-sm font-semibold tabular-nums text-success">{formatAccountNumber(vesting.releasableVestedTokens, 0)}</p></div>
            </div>
            <div className="mt-4"><div className="mb-2 flex items-center justify-between gap-3 text-xs"><span className="text-text-muted">Vesting progress</span><strong className="tabular-nums text-text-secondary">{vesting.progressPercent.toFixed(1)}%</strong></div><Progress value={vesting.progressPercent} label={`${record.tokenName} vesting progress`} /></div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-xs leading-5 text-text-secondary">Release sends the currently vested amount from the indexed creator vault to its beneficiary.</p><Button size="compact" loading={busy===record.id} disabled={vesting.releasableVestedTokens<=0||Boolean(busy)} onClick={()=>void release(record)}>Release vested tokens</Button></div>
          </Card>
        );
      })}
      {message?<p className="text-xs text-text-secondary" role="status">{message}</p>:null}
    </div>
  );
}
