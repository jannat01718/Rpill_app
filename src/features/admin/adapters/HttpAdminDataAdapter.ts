import { rpillApiFetch } from "@/lib/api/rpillApiClient";
import type { AdminSnapshot } from "../types";
export class HttpAdminDataAdapter {
  getSnapshot(walletAddress: `0x${string}`): Promise<AdminSnapshot> {
    return rpillApiFetch<AdminSnapshot>(`/api/v1/admin/snapshot?wallet=${encodeURIComponent(walletAddress)}`);
  }
}
