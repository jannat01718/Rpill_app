"use client";

import { useMemo } from "react";
import { Badge, Button } from "@/components/ui";
import { useRpillWallet } from "@/features/wallet";
import type { AccountSnapshot } from "../types";
import { AccountActions } from "./AccountActions";
import { AccountTabs } from "./AccountTabs";
import { DisconnectedAccount } from "./DisconnectedAccount";
import { ProfileHero } from "./ProfileHero";
import { ProfileStats } from "./ProfileStats";

export function AccountHub({ snapshot,onRefresh,refreshing=false }: { snapshot: AccountSnapshot;onRefresh?:()=>void;refreshing?:boolean }) {
  const wallet = useRpillWallet();
  const liveIdentity = useMemo(() => ({
    ...snapshot.identity,
    address: wallet.address ?? snapshot.identity.address,
    networkLabel: wallet.networkName,
  }), [snapshot.identity, wallet.address, wallet.networkName]);

  if (!wallet.connected) {
    return <DisconnectedAccount connecting={wallet.connecting} error={wallet.error} onConnect={() => void wallet.connect()} />;
  }

  return (
    <div className="min-w-0 space-y-4" data-testid="account-connected">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-[0.875rem] border border-primary/20 bg-[linear-gradient(180deg,rgba(236,69,79,0.08),rgba(236,69,79,0.03))] px-3.5 py-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="success">Wallet connected</Badge>
            <Badge tone={wallet.supportedChain ? "primary" : "warning"}>{wallet.networkName}</Badge>
          </div>
          <p className="mt-1 text-[0.6875rem] leading-5 text-text-secondary">Wallet identity and native ETH balance come from the connected provider. Portfolio, positions, created tokens and vesting are loaded from the active data adapter.</p>
        </div>
        <div className="flex gap-2">{onRefresh?<Button size="compact" variant="secondary" loading={refreshing} onClick={onRefresh}>Refresh profile</Button>:null}<Button size="compact" variant="ghost" onClick={() => void wallet.disconnect()}>Disconnect</Button></div>
      </div>
      <ProfileHero identity={liveIdentity} />
      <ProfileStats stats={snapshot.stats} />
      <AccountActions identity={liveIdentity} />
      <AccountTabs snapshot={{ ...snapshot, identity: liveIdentity }} />
    </div>
  );
}
