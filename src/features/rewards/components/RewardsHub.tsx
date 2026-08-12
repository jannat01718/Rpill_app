"use client";

import { useMemo, useState } from "react";
import { useRpillWallet } from "@/features/wallet";
import { Button, Tabs, TabsContent } from "@/components/ui";
import { PageHeader } from "@/components/layout";
import type { RewardsSnapshot, RewardsTabId } from "../types";
import { RewardsTabs } from "./RewardsTabs";
import { RewardsDashboard } from "./RewardsDashboard";
import { CommunityTaskList } from "./CommunityTaskList";
import { AirdropPanel } from "./AirdropPanel";
import { FeeClaimsPanel } from "./FeeClaimsPanel";
import { ReferralPanel } from "./ReferralPanel";
import { RewardsHistory } from "./RewardsHistory";
import { RewardsRules } from "./RewardsRules";
import { rpillApiFetch } from "@/lib/api/rpillApiClient";

export function RewardsHub({ snapshot }: { snapshot: RewardsSnapshot }) {
  const wallet = useRpillWallet();
  const [current,setCurrent]=useState(snapshot);const[refreshing,setRefreshing]=useState(false);const[refreshError,setRefreshError]=useState<string|null>(null);
  const [tab, setTab] = useState<RewardsTabId>("earn");
  const [referralOpen, setReferralOpen] = useState(false);
  const walletAwareSnapshot = useMemo<RewardsSnapshot>(() => ({
    ...current,
    identity: {
      ...current.identity,
      connected: wallet.connected,
      address: wallet.address,
      networkLabel: wallet.networkName,
    },
  }), [current, wallet.address, wallet.connected, wallet.networkName]);
  async function refresh(){setRefreshing(true);setRefreshError(null);try{setCurrent(await rpillApiFetch<RewardsSnapshot>("/api/v1/rewards/snapshot"));}catch(value){setRefreshError(value instanceof Error?value.message:"Rewards refresh failed.");}finally{setRefreshing(false);}}

  return (
    <div className="grid min-w-0 gap-4 sm:gap-5" data-testid="rewards-page">
      <PageHeader
        eyebrow="Season 1"
        title="Points, airdrop & fee claims"
        description="Earn Points through eligible trades and community tasks, estimate the seasonal RPILL airdrop, and review fee/referral claim activity."
        actions={
          <div className="grid w-full min-w-0 grid-cols-3 gap-2 xl:w-[36rem]">
            <Button className="w-full whitespace-nowrap" size="standard" variant="ghost" loading={refreshing} onClick={()=>void refresh()}>Refresh</Button>
            <Button className="w-full whitespace-nowrap" size="standard" variant="ghost" onClick={() => { setReferralOpen(false); setTab("claims"); }}>ETH fee claims</Button>
            <Button className="w-full whitespace-nowrap" size="standard" variant="ghost" onClick={() => setReferralOpen(true)}>Referral program</Button>
          </div>
        }
      />
      <p className="sr-only" aria-live="polite">Rewards snapshot refreshed {current.asOfIso}</p>{refreshError?<p className="text-xs text-danger" role="alert">{refreshError}</p>:null}
      <RewardsDashboard snapshot={walletAwareSnapshot} />
      {referralOpen ? (
        <ReferralPanel referral={current.referral} onBack={() => setReferralOpen(false)} />
      ) : (
        <Tabs value={tab} defaultValue="earn" onValueChange={(value) => setTab(value as RewardsTabId)}>
          <RewardsTabs />
          <TabsContent value="earn" className="mt-4"><CommunityTaskList tasks={current.tasks} startingSocialPoints={current.points.social} walletConnected={wallet.connected} walletConnecting={wallet.connecting} onConnectWallet={() => void wallet.connect()} /></TabsContent>
          <TabsContent value="airdrop" className="mt-4"><AirdropPanel snapshot={current} /></TabsContent>
          <TabsContent value="claims" className="mt-4"><FeeClaimsPanel claims={current.feeClaims} vaults={current.vaults} /></TabsContent>
          <TabsContent value="history" className="mt-4"><RewardsHistory entries={current.history} /></TabsContent>
          <TabsContent value="rules" className="mt-4"><RewardsRules /></TabsContent>
        </Tabs>
      )}
    </div>
  );
}
