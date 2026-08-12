"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout";
import { Button, Card } from "@/components/ui";
import { ensureBackendWalletSession } from "@/features/execution";
import { useRpillWallet } from "@/features/wallet";
import { rpillApiFetch } from "@/lib/api/rpillApiClient";
import type { AccountSnapshot } from "../types";
import { AccountHub } from "./AccountHub";

export function AccountProductionPage() {
  const wallet = useRpillWallet();
  const [snapshot, setSnapshot] = useState<AccountSnapshot | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(()=>{if(snapshot&&wallet.address&&snapshot.identity.address.toLowerCase()!==wallet.address.toLowerCase())setSnapshot(null);if(!wallet.connected)setSnapshot(null);},[snapshot,wallet.address,wallet.connected]);

  async function load() {
    if (!wallet.address || !wallet.chainId) { await wallet.connect(); return; }
    setBusy(true); setError(null);
    try {
      const provider = await wallet.getProvider();
      await ensureBackendWalletSession(provider, wallet.address, wallet.chainId);
      setSnapshot(await rpillApiFetch<AccountSnapshot>("/api/v1/account/snapshot"));
    } catch (value) { setError(value instanceof Error ? value.message : "Account data could not be loaded."); }
    finally { setBusy(false); }
  }

  if (snapshot) return <AccountHub snapshot={snapshot} refreshing={busy} onRefresh={()=>void load()} />;
  return <div className="min-w-0"><PageHeader eyebrow="Account" title="Profile & portfolio" description="Connect and authenticate your wallet to load indexed account data." /><Card className="mt-5 p-5"><p className="text-sm text-text-secondary">A signed wallet session is required to load indexed account data. Missing backend data is shown as unavailable rather than substituted.</p>{error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}<Button className="mt-4" loading={busy || wallet.connecting} onClick={() => void load()}>{wallet.connected ? "Authenticate & load account" : "Connect wallet"}</Button></Card></div>;
}
