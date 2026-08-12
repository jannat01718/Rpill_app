"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout";
import { Button, Card } from "@/components/ui";
import { ensureBackendWalletSession } from "@/features/execution";
import { useRpillWallet } from "@/features/wallet";
import { rpillApiFetch } from "@/lib/api/rpillApiClient";
import type { RewardsSnapshot } from "../types";
import { RewardsHub } from "./RewardsHub";

export function RewardsProductionPage() {
  const wallet = useRpillWallet();
  const [snapshot, setSnapshot] = useState<RewardsSnapshot | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function load() {
    if (!wallet.address || !wallet.chainId) { await wallet.connect(); return; }
    setBusy(true); setError(null);
    try {
      const provider = await wallet.getProvider();
      await ensureBackendWalletSession(provider, wallet.address, wallet.chainId);
      setSnapshot(await rpillApiFetch<RewardsSnapshot>("/api/v1/rewards/snapshot"));
    } catch (value) { setError(value instanceof Error ? value.message : "Rewards data could not be loaded."); }
    finally { setBusy(false); }
  }
  if (snapshot) return <RewardsHub snapshot={snapshot} />;
  return <div className="min-w-0"><PageHeader eyebrow="Season 1" title="Points, airdrop & fee claims" description="Authenticate your wallet to load the production rewards ledger." /><Card className="mt-5 p-5"><p className="text-sm text-text-secondary">A signed wallet session is required before rewards balances or claim state are loaded.</p>{error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}<Button className="mt-4" loading={busy || wallet.connecting} onClick={() => void load()}>{wallet.connected ? "Authenticate & load rewards" : "Connect wallet"}</Button></Card></div>;
}
