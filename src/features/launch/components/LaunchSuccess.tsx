"use client";

import Link from "next/link";
import { AddressCopy, Button, Card } from "@/components/ui";
import { buttonClassName } from "@/components/ui/Button";
import type { TokenLaunchResult } from "../types";
import { formatLaunchNumber, formatLaunchPercent } from "../format";

export function LaunchSuccess({ result, onCreateAnother }: { result: TokenLaunchResult; onCreateAnother: () => void }) {
  const address = result.contractAddress;
  const allocation = result.request.allocation;
  const creatorFee = result.request.configuration.mode === "creator" ? result.request.configuration.creatorFeePercent : 0;

  return (
    <Card className="min-w-0 p-5 sm:p-6">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full border border-success/40 bg-success/10 text-xl font-bold text-success">✓</div>
        <h2 className="mt-4 text-xl font-bold text-text-primary">Launch request submitted</h2>
        <p className="mt-2 text-sm text-text-secondary">
          {address ? "The production adapter returned a confirmed token contract." : "The production launch request was submitted. Contract discovery remains pending until the indexed deployment event is projected."}
        </p>
      </div>

      <div className="mx-auto mt-6 grid max-w-2xl min-w-0 gap-3 rounded-card border border-border bg-background-raised p-4 sm:grid-cols-2">
        <div className="min-w-0"><p className="text-xs text-text-muted">Reference ID</p><p className="mt-1 break-all text-sm font-semibold text-text-primary">{result.referenceId}</p></div>
        <div className="min-w-0"><p className="text-xs text-text-muted">Contract</p>{address ? <AddressCopy value={address} className="mt-1" /> : <p className="mt-1 text-sm font-semibold text-text-primary">Pending indexed deployment event</p>}</div>
        <div className="min-w-0"><p className="text-xs text-text-muted">Supply</p><p className="mt-1 text-sm font-semibold text-text-primary">{formatLaunchNumber(allocation.totalSupply, 0)}</p></div>
        <div className="min-w-0"><p className="text-xs text-text-muted">Creator allocation</p><p className="mt-1 text-sm font-semibold text-text-primary">{formatLaunchPercent(allocation.creatorAllocationPercent)}</p></div>
        <div className="min-w-0"><p className="text-xs text-text-muted">Creator fee</p><p className="mt-1 text-sm font-semibold text-text-primary">{formatLaunchPercent(creatorFee, 2)}</p></div>
        <div className="min-w-0"><p className="text-xs text-text-muted">Created</p><p className="mt-1 text-sm font-semibold text-text-primary">{new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC", timeZoneName: "short" }).format(new Date(result.createdAtIso))}</p></div>
      </div>

      <div className="mt-6 flex min-w-0 flex-wrap justify-center gap-2">
        {address ? <Link className={buttonClassName()} href={`/token/${encodeURIComponent(result.request.details.ticker)}`}>View Token</Link> : <Button disabled>View Token</Button>}
        <Button variant="ghost" onClick={onCreateAnother}>Create Another</Button>
      </div>
    </Card>
  );
}
