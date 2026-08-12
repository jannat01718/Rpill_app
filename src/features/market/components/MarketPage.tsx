import { ServiceUnavailable } from "@/components/ui";
import { RpillApiClientError } from "@/lib/api/rpillApiClient";
import { marketDataAdapter } from "../adapters/MarketDataAdapter";
import type { MarketToken } from "../types";
import { CampaignBanner } from "./CampaignBanner";
import { MarketBrowser } from "./MarketBrowser";
import { MarketHero } from "./MarketHero";
import { MarketSpotlight } from "./MarketSpotlight";
import { PlatformStats } from "./PlatformStats";

export async function MarketPage() {
  let tokens: readonly MarketToken[] = [];
  let marketUnavailable = false;
  try {
    tokens = await marketDataAdapter.listTokens();
  } catch (error) {
    if (!(error instanceof RpillApiClientError)) throw error;
    marketUnavailable = true;
  }
  const spotlight = [...tokens]
    .filter((token) => token.verified)
    .sort((a, b) => b.change24h - a.change24h)[0] ?? tokens[0];

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">
      <MarketHero />
      <CampaignBanner />
      {spotlight ? <MarketSpotlight token={spotlight} /> : null}
      <PlatformStats tokens={tokens} />
      {marketUnavailable ? <ServiceUnavailable title="Market data is unavailable" description="The page controls remain available, but live token cards require the PostgreSQL/indexer services to be configured and reachable." /> : null}
      <MarketBrowser tokens={tokens} />
    </div>
  );
}
