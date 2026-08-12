export type LeaderboardSort = "overall" | "volume" | "launches" | "points";

export interface LeaderboardParticipant {
  id: string;
  name: string;
  wallet: string;
  score: number;
  volumeUsd: number;
  transactions: number;
  launches: number;
  points: number;
}

export interface LeaderboardSnapshot {
  participants: readonly LeaderboardParticipant[];
  updatedAtIso: string;
  integrationMode: "backend";
}

export interface LeaderboardRow extends LeaderboardParticipant {
  displayRank: number;
}
