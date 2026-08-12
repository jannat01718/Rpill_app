import { rpillApiFetch } from "@/lib/api/rpillApiClient";
import type { RewardsSnapshot } from "../types";
export class HttpRewardsReadAdapter {
  getSnapshot(walletAddress?: `0x${string}`): Promise<RewardsSnapshot> {
    const query = walletAddress ? `?wallet=${encodeURIComponent(walletAddress)}` : "";
    return rpillApiFetch<RewardsSnapshot>(`/api/v1/rewards/snapshot${query}`);
  }
}
