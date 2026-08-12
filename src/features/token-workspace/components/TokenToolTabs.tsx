"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui";
import type { TokenWorkspaceData } from "../types";
import { TokenAbout } from "./TokenAbout";
import { TokenCurve } from "./TokenCurve";
import { TokenHolders } from "./TokenHolders";
import { TokenLiquidity } from "./TokenLiquidity";

export function TokenToolTabs({ token }: { token: TokenWorkspaceData }) {
  return (
    <div className="min-w-0" data-testid="token-tool-tabs">
      <Tabs defaultValue="holders" className="min-w-0">
        <TabsList aria-label="Token tools" className="grid w-full grid-cols-4 overflow-visible">
          <TabsTrigger value="holders" className="w-full min-w-0 px-1">Holders</TabsTrigger>
          <TabsTrigger value="curve" className="w-full min-w-0 px-1">Curve</TabsTrigger>
          <TabsTrigger value="liquidity" className="w-full min-w-0 px-1">Liquidity</TabsTrigger>
          <TabsTrigger value="about" className="w-full min-w-0 px-1">About</TabsTrigger>
        </TabsList>
        <TabsContent value="holders" className="mt-3"><TokenHolders token={token} /></TabsContent>
        <TabsContent value="curve" className="mt-3"><TokenCurve token={token} /></TabsContent>
        <TabsContent value="liquidity" className="mt-3"><TokenLiquidity token={token} /></TabsContent>
        <TabsContent value="about" className="mt-3"><TokenAbout token={token} /></TabsContent>
      </Tabs>
    </div>
  );
}
