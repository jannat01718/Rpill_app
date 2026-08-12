"use client";
import { useState } from "react";
import { AddressCopy, Badge, Button, Card } from "@/components/ui";
import { useRpillWallet } from "@/features/wallet";
import { adminActionAdapter } from "../adapters/AdminActionAdapter";
import type { AdminSection, AdminSnapshot } from "../types";
import { AdminNavigation } from "./AdminNavigation";
import { AdminDashboard } from "./AdminDashboard";
import { LaunchRequests } from "./LaunchRequests";
import { TokenManagement } from "./TokenManagement";
import { UserManagement } from "./UserManagement";
import { FinanceTreasury } from "./FinanceTreasury";
import { RewardsAdmin } from "./RewardsAdmin";
import { CommunityModeration } from "./CommunityModeration";
import { TransactionMonitor } from "./TransactionMonitor";
import { SecurityRisk } from "./SecurityRisk";
import { SystemHealth } from "./SystemHealth";
import { TeamPermissions } from "./TeamPermissions";
import { AuditLog } from "./AuditLog";

export function AdminHub({ snapshot }: { snapshot: AdminSnapshot }) {
  const wallet = useRpillWallet();
  const [active,setActive]=useState<AdminSection>("dashboard");
  const [result,setResult]=useState<string>("");
  const [busy,setBusy]=useState(false);
  async function onAction(action:string,target:string){
    if (busy) return;
    setBusy(true);
    try {
      const response=await adminActionAdapter.execute({action,target});
      setResult(response.message);
    } catch (error) {
      setResult(error instanceof Error ? error.message : "Admin action could not be completed.");
    } finally {
      setBusy(false);
    }
  }
  const content = active === "dashboard" ? <AdminDashboard kpis={snapshot.kpis} launches={snapshot.launchRequests} reports={snapshot.moderation} health={snapshot.health} />
    : active === "launches" ? <LaunchRequests items={snapshot.launchRequests} onAction={onAction} />
    : active === "tokens" ? <TokenManagement items={snapshot.tokens} onAction={onAction} />
    : active === "users" ? <UserManagement items={snapshot.users} onAction={onAction} />
    : active === "finance" ? <FinanceTreasury vaults={snapshot.treasury} onAction={onAction} />
    : active === "rewards" ? <RewardsAdmin state={snapshot.rewards} onAction={onAction} />
    : active === "moderation" ? <CommunityModeration items={snapshot.moderation} onAction={onAction} />
    : active === "transactions" ? <TransactionMonitor items={snapshot.transactions} />
    : active === "security" ? <SecurityRisk items={snapshot.security} onAction={onAction} />
    : active === "health" ? <SystemHealth items={snapshot.health} />
    : active === "team" ? <TeamPermissions items={snapshot.team} onAction={onAction} />
    : <AuditLog items={snapshot.audit} />;
  return <div className="grid min-w-0 gap-4" data-testid="admin-hub"><Card className="min-w-0 p-3"><div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><Badge tone={wallet.connected ? "success" : "neutral"}>{wallet.connected ? "Wallet connected" : "Wallet disconnected"}</Badge>{wallet.connected ? <Badge tone={wallet.supportedChain ? "primary" : "warning"}>{wallet.networkName}</Badge> : null}</div>{wallet.connected ? <div className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5"><span className="text-[0.625rem] text-text-secondary">Connected subject:</span>{wallet.fullAddress ? (<AddressCopy value={wallet.fullAddress} />) : null}<span className="text-[0.625rem] leading-5 text-text-secondary">Server authorization controls admin access.</span></div> : <p className="mt-1 text-[0.625rem] leading-5 text-text-secondary">Connect a wallet to authenticate the active EVM subject. Trusted server authorization controls admin access.</p>}</div>{!wallet.connected ? <Button size="compact" variant="secondary" loading={wallet.connecting} onClick={()=>void wallet.connect()}>Connect wallet</Button> : null}</div></Card><div className="grid min-w-0 gap-4 xl:grid-cols-[14.25rem_minmax(0,1fr)] xl:items-start"><AdminNavigation active={active} onChange={setActive} /><div className="grid min-w-0 gap-4">{result?<Card className="border-warning/30 bg-warning/5 p-3"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex min-w-0 items-start gap-2"><Badge tone="warning">Action result</Badge><p className="min-w-0 text-[0.625rem] leading-5 text-text-secondary">{result}</p></div><Button size="compact" variant="ghost" onClick={()=>setResult("")}>Dismiss</Button></div></Card>:null}{busy?<p className="font-mono text-[0.625rem] text-text-muted" aria-live="polite">Checking admin action adapter…</p>:null}{content}</div></div></div>;
}
