"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui";
import type { TokenWorkspaceData } from "../types";
import { LaunchConfigurationSummary } from "./LaunchConfigurationSummary";
import { TokenCommunityPreview } from "./TokenCommunityPreview";
import { TokenOverviewMetrics } from "./TokenOverviewMetrics";
import { TokenPriceChart } from "./TokenPriceChart";
import { TokenToolTabs } from "./TokenToolTabs";
import { TokenTradesPlaceholder } from "./TokenTradesPlaceholder";

export function TokenWorkspaceView({ token }: { token: TokenWorkspaceData }) {
  return (
    <div className="min-w-0" data-testid="token-workspace-tabs">
      <Tabs defaultValue="overview" className="min-w-0">
        <TabsList aria-label="Token workspace sections" className="grid w-full grid-cols-4 overflow-visible">
          <TabsTrigger value="overview" className="w-full min-w-0 px-1.5">Overview</TabsTrigger>
          <TabsTrigger value="chart" className="w-full min-w-0 px-1.5">Chart</TabsTrigger>
          <TabsTrigger value="chat" className="w-full min-w-0 px-1.5">Chat</TabsTrigger>
          <TabsTrigger value="trades" className="w-full min-w-0 px-1.5">Trades</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-3">
          <div className="grid min-w-0 gap-3 sm:gap-4">
            <TokenPriceChart points={token.priceSeries} />
            <TokenOverviewMetrics token={token} />
            <LaunchConfigurationSummary items={token.immutableLaunchConfig} />
            <TokenToolTabs token={token} />
          </div>
        </TabsContent>

        <TabsContent value="chart" className="mt-3">
          <TokenPriceChart points={token.priceSeries} title={`${token.market.symbol} market chart`} expanded />
        </TabsContent>

        <TabsContent value="chat" className="mt-3">
          <TokenCommunityPreview token={token} />
        </TabsContent>

        <TabsContent value="trades" className="mt-3">
          <TokenTradesPlaceholder trades={token.trades} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
