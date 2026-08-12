import type { LeaderboardSnapshot } from "../types";
import { HttpLeaderboardDataAdapter } from "./HttpLeaderboardDataAdapter";

export interface LeaderboardDataAdapter { getSnapshot(): Promise<LeaderboardSnapshot>; }
export const leaderboardDataAdapter: LeaderboardDataAdapter = new HttpLeaderboardDataAdapter();
