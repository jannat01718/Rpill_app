import type { MarketToken } from "../types";
import { HttpMarketDataAdapter } from "./HttpMarketDataAdapter";

export interface MarketDataAdapter {
  listTokens(): Promise<readonly MarketToken[]>;
}

export const marketDataAdapter: MarketDataAdapter = new HttpMarketDataAdapter();
