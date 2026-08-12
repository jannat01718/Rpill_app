import type { LeaderboardParticipant, LeaderboardRow, LeaderboardSort } from "./types";

function compare(a: LeaderboardParticipant, b: LeaderboardParticipant, sort: LeaderboardSort) {
  const primary = sort === "volume" ? b.volumeUsd - a.volumeUsd : sort === "launches" ? b.launches - a.launches : sort === "points" ? b.points - a.points : b.score - a.score;
  return primary || b.score - a.score || a.wallet.localeCompare(b.wallet);
}

export function queryLeaderboard(participants: readonly LeaderboardParticipant[], search: string, sort: LeaderboardSort): LeaderboardRow[] {
  const needle = search.trim().toLowerCase();
  return participants
    .filter((participant) => !needle || `${participant.name} ${participant.wallet}`.toLowerCase().includes(needle))
    .slice()
    .sort((a, b) => compare(a, b, sort))
    .map((participant, index) => ({ ...participant, displayRank: index + 1 }));
}

export function summarizeLeaderboard(participants: readonly LeaderboardParticipant[]) {
  return {
    participants: participants.length,
    combinedVolumeUsd: participants.reduce((sum, item) => sum + item.volumeUsd, 0),
    launches: participants.reduce((sum, item) => sum + item.launches, 0),
    points: participants.reduce((sum, item) => sum + item.points, 0),
  };
}
