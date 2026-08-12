"use client";

import { useState } from "react";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Metric } from "@/components/ui";
import type { ReferralSnapshot } from "../types";
import { formatEth } from "../format";

export function ReferralPanel({ referral, onBack }: { referral: ReferralSnapshot; onBack: () => void }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(new URL(referral.invitePath,window.location.origin).toString());
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="grid min-w-0 gap-4">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-[0.625rem] border border-border bg-surface px-3 py-2">
        <div><p className="text-sm font-semibold text-text-primary">Referral program</p><p className="text-xs text-text-secondary">Wallet-linked referral snapshot</p></div>
        <Button size="compact" variant="ghost" onClick={onBack}>Back to Points</Button>
      </div>
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><CardTitle>Invite & earn</CardTitle><CardDescription>Referral commission is backed by the Referral & Influencer Vault in the product model.</CardDescription></div>
            <Badge tone="warning">Settlement unavailable</Badge>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Metric label="Referred wallets" value={referral.walletCount} />
            <Metric label="Referral volume" value={`${referral.volumeEth.toFixed(2)} ETH`} />
            <Metric label="Claimable commission" value={formatEth(referral.claimableEth)} />
          </div>
          <div className="grid min-w-0 gap-2 rounded-[0.625rem] border border-border bg-[#0d0e10] p-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0">
              <p className="text-xs text-text-muted">Invite path · code {referral.inviteCode}</p>
              <p className="mt-1 break-all text-sm font-semibold text-text-primary">{referral.invitePath}</p>
            </div>
            <Button size="compact" variant="secondary" onClick={copy}>{copied ? "Copied" : "Copy invite"}</Button>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-text-primary">Recent earnings</p>
            <div className="grid gap-2">
              {referral.recentEarnings.map((earning) => (
                <div key={earning.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-[0.625rem] border border-border bg-[#0d0e10] p-3 text-xs">
                  <span className="min-w-0 text-text-secondary">{earning.walletLabel} · {new Date(earning.occurredAt).toLocaleDateString("en-US", { timeZone: "UTC" })}</span>
                  <strong className="whitespace-nowrap tabular-nums text-text-primary">+{formatEth(earning.amountEth)}</strong>
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs leading-5 text-text-secondary">Production referral attribution, anti-abuse rules and claim settlement require backend/contract integration.</p>
        </CardContent>
      </Card>
    </div>
  );
}
