import type { CommunityFilter, CommunityRoom, CommunityStatsSnapshot } from "./types";

export function matchesRoomQuery(room: CommunityRoom, query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return [room.tokenName, room.symbol, room.creator].some((value) => value.toLowerCase().includes(normalized));
}

export function roomMatchesFilter(room: CommunityRoom, filter: CommunityFilter) {
  if (filter === "following") return room.following;
  if (filter === "new") return room.newLaunch;
  if (filter === "mine") return room.ownedByCurrentUser;
  return true;
}

export function filterCommunityRooms(rooms: readonly CommunityRoom[], query: string, filter: CommunityFilter) {
  return rooms
    .filter((room) => matchesRoomQuery(room, query) && roomMatchesFilter(room, filter))
    .sort((a, b) => {
      if (filter === "trending") return b.trendingScore - a.trendingScore;
      return Date.parse(b.latestActivityAt) - Date.parse(a.latestActivityAt);
    });
}

export function buildCommunityStats(rooms: readonly CommunityRoom[], verifiedTrades24h: number): CommunityStatsSnapshot {
  return {
    liveRooms: rooms.length,
    onlineMembers: rooms.reduce((total, room) => total + room.onlineCount, 0),
    verifiedTrades24h,
    unreadMessages: rooms.reduce((total, room) => total + room.unreadCount, 0),
  };
}
