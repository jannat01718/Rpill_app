"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout";
import { Badge, Button, Card } from "@/components/ui";
import { ensureBackendWalletSession } from "@/features/execution";
import { useRpillWallet } from "@/features/wallet";
import { rpillApiFetch } from "@/lib/api/rpillApiClient";
import type { AdminSnapshot } from "../types";
import { AdminHub } from "./AdminHub";

export function AdminProductionPage() {
  const wallet = useRpillWallet();
  const [snapshot, setSnapshot] = useState<AdminSnapshot | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function load() {
    if (!wallet.address || !wallet.chainId) { await wallet.connect(); return; }
    setBusy(true); setError(null);
    try {
      const provider = await wallet.getProvider();
      await ensureBackendWalletSession(provider, wallet.address, wallet.chainId);
      setSnapshot(await rpillApiFetch<AdminSnapshot>("/api/v1/admin/snapshot"));
    } catch (value) { setError(value instanceof Error ? value.message : "Admin authorization failed."); }
    finally { setBusy(false); }
  }
  if (snapshot) return <div className="min-w-0"><PageHeader eyebrow="Operations" title="Admin workspace" description="Trusted server-authorized operations workspace." /><div className="mt-5"><AdminHub snapshot={snapshot} /></div></div>;
  return <div className="min-w-0"><PageHeader eyebrow="Operations" title="Admin workspace" description="A signed wallet session and trusted server authorization are required." /><Card className="mt-5 p-5"><Badge tone="warning">Authorization required</Badge>{error ? <p className="mt-3 text-sm text-danger">{error}</p> : <p className="mt-3 text-sm text-text-secondary">Trusted server authorization has not yet been verified for this wallet.</p>}<Button className="mt-4" loading={busy || wallet.connecting} onClick={() => void load()}>{wallet.connected ? "Authenticate & verify access" : "Connect wallet"}</Button></Card></div>;
}
