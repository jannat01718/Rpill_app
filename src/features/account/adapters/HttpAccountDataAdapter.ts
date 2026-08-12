import { rpillApiFetch } from "@/lib/api/rpillApiClient";
import type { AccountSnapshot } from "../types";
export class HttpAccountDataAdapter {
  getSnapshot(walletAddress: `0x${string}`): Promise<AccountSnapshot> {
    return rpillApiFetch<AccountSnapshot>(`/api/v1/account/snapshot?wallet=${encodeURIComponent(walletAddress)}`);
  }
}
