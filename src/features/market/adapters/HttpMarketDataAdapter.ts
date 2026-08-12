import { rpillApiFetch } from "@/lib/api/rpillApiClient";
import type { MarketToken } from "../types";
import type { MarketDataAdapter } from "./MarketDataAdapter";
export class HttpMarketDataAdapter implements MarketDataAdapter {
  listTokens(): Promise<readonly MarketToken[]> { return rpillApiFetch<readonly MarketToken[]>("/api/v1/market/tokens"); }
}
