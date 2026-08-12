import { rpillApiFetch } from "@/lib/api/rpillApiClient";
import type { LeaderboardSnapshot } from "../types";
import type { LeaderboardDataAdapter } from "./LeaderboardDataAdapter";
export class HttpLeaderboardDataAdapter implements LeaderboardDataAdapter {
  getSnapshot(): Promise<LeaderboardSnapshot> { return rpillApiFetch<LeaderboardSnapshot>("/api/v1/leaderboard"); }
}
