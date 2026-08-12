import type { CommunityService } from "@/server/services/contracts";
import type { CommunityMessage, CommunityPulseItem, CommunityRoom, CommunityRoomDetail } from "@/features/community/types";
import type { SendCommunityMessageInput } from "@/features/community/adapters/CommunityAdapter";
import { ApiForbiddenError, ApiValidationError } from "@/server/api/errors";
import { query, withTransaction } from "@/server/db/pool";
import { ensureWalletIdentity, networkIdForChain, rawToNumber, shortenAddress } from "@/server/db/helpers";

interface RoomRow {
  room_id: string;
  symbol: string;
  name: string;
  avatar: string;
  chain_id: string | number;
  token_created_at: Date;
  creator: string | null;
  online_count: string;
  member_count: string;
  latest_body: string | null;
  latest_at: Date | null;
  curve_progress_bps: number | null;
  price_usd: string | null;
  old_price_usd: string | null;
}

async function materializeCommunityState(): Promise<void> {
  await query(`
    INSERT INTO community_rooms(token_id)
    SELECT t.id
    FROM tokens t
    WHERE t.status <> 'paused'
    ON CONFLICT(token_id) DO NOTHING
  `);

  await query(`
    INSERT INTO community_memberships(room_id,wallet_identity_id,role,following)
    SELECT r.id,t.creator_wallet_id,'creator',true
    FROM community_rooms r
    JOIN tokens t ON t.id=r.token_id
    WHERE t.creator_wallet_id IS NOT NULL AND r.archived_at IS NULL
    ON CONFLICT(room_id,wallet_identity_id)
    DO UPDATE SET role='creator'
  `);

  await query(`
    INSERT INTO community_messages(room_id,kind,body,verified_trade_id)
    SELECT r.id,
           'verified-trade',
           CASE WHEN tr.side='buy' THEN 'Verified buy confirmed on-chain.' ELSE 'Verified sell confirmed on-chain.' END,
           tr.id
    FROM trades tr
    JOIN community_rooms r ON r.token_id=tr.token_id
    WHERE tr.finality IN ('confirmed','finalized')
      AND NOT EXISTS (SELECT 1 FROM community_messages m WHERE m.verified_trade_id=tr.id)
    ON CONFLICT DO NOTHING
  `);
}

function roomFrom(row: RoomRow): CommunityRoom | null {
  const networkId = networkIdForChain(Number(row.chain_id));
  if (!networkId) return null;
  const price = Number(row.price_usd ?? 0);
  const old = Number(row.old_price_usd ?? 0);
  const latestActivityAt = row.latest_at?.toISOString() ?? row.token_created_at.toISOString();
  const ageMs = Date.now() - row.token_created_at.getTime();
  return {
    symbol: row.symbol,
    tokenName: row.name,
    avatar: row.avatar || row.symbol[0]!,
    networkId,
    creator: row.creator ?? "Unknown",
    onlineCount: Number(row.online_count),
    memberCount: Number(row.member_count),
    unreadCount: 0,
    change24h: old > 0 ? ((price - old) / old) * 100 : 0,
    curveProgress: Number(row.curve_progress_bps ?? 0) / 100,
    latestMessagePreview: row.latest_body ?? "Room opened for this token.",
    latestActivityAt,
    trendingScore: Number(row.online_count) * 10 + Number(row.member_count),
    following: false,
    newLaunch: ageMs >= 0 && ageMs <= 72 * 60 * 60 * 1000,
    ownedByCurrentUser: false,
  };
}

const ROOM_SQL = `SELECT r.id room_id,t.symbol,t.name,t.avatar,t.chain_id,t.created_at token_created_at,w.wallet_address creator,
 (SELECT COUNT(*) FROM community_memberships m WHERE m.room_id=r.id AND m.last_seen_at>now()-interval '5 minutes')::text online_count,
 (SELECT COUNT(*) FROM community_memberships m WHERE m.room_id=r.id)::text member_count,
 msg.body latest_body,msg.created_at latest_at,latest.curve_progress_bps,latest.price_usd,prev.price_usd old_price_usd
 FROM community_rooms r JOIN tokens t ON t.id=r.token_id LEFT JOIN wallet_identities w ON w.id=t.creator_wallet_id
 LEFT JOIN LATERAL(SELECT body,created_at FROM community_messages c WHERE c.room_id=r.id AND c.moderated_at IS NULL ORDER BY c.created_at DESC LIMIT 1) msg ON true
 LEFT JOIN LATERAL(SELECT * FROM token_market_snapshots s WHERE s.token_id=t.id ORDER BY captured_at DESC LIMIT 1) latest ON true
 LEFT JOIN LATERAL(SELECT price_usd FROM token_market_snapshots p WHERE p.token_id=t.id AND p.captured_at<=now()-interval '24 hours' ORDER BY captured_at DESC LIMIT 1) prev ON true`;

export class PostgresCommunityService implements CommunityService {
  async listPulse(): Promise<readonly CommunityPulseItem[]> {
    await materializeCommunityState();
    const rows = await query<{ id: string; symbol: string; kind: string; body: string; created_at: Date }>(`SELECT m.id,t.symbol,m.kind,m.body,m.created_at FROM community_messages m JOIN community_rooms r ON r.id=m.room_id JOIN tokens t ON t.id=r.token_id WHERE m.moderated_at IS NULL ORDER BY m.created_at DESC LIMIT 30`);
    return rows.rows.map((row) => ({
      id: row.id,
      roomSymbol: row.symbol,
      label: row.kind === "creator-announcement" ? "Creator update" : row.kind === "verified-trade" ? "Verified trade" : "Room activity",
      detail: row.body,
      occurredAt: row.created_at.toISOString(),
      tone: row.kind === "verified-trade" ? "success" : row.kind === "creator-announcement" ? "warning" : "neutral",
    }));
  }

  async getVerifiedTrades24h(): Promise<number> {
    const result = await query<{ count: string }>(`SELECT COUNT(*)::text count FROM trades WHERE occurred_at >= now()-interval '24 hours' AND finality IN ('confirmed','finalized')`);
    return Number(result.rows[0]?.count ?? 0);
  }

  async listRooms(walletAddress?: `0x${string}`): Promise<readonly CommunityRoom[]> {
    await materializeCommunityState();
    const result = await query<RoomRow>(`${ROOM_SQL} WHERE r.archived_at IS NULL ORDER BY latest_at DESC NULLS LAST,t.created_at DESC LIMIT 200`);
    const rooms = result.rows.map(roomFrom).filter((room): room is CommunityRoom => Boolean(room));
    if (!walletAddress) return rooms;

    const personalized = await query<{ room_id: string; following: boolean; unread_count: string }>(`
      SELECT m.room_id,m.following,
             (SELECT COUNT(*) FROM community_messages cm WHERE cm.room_id=m.room_id AND cm.moderated_at IS NULL AND cm.created_at>COALESCE(m.last_read_at,to_timestamp(0)) AND cm.author_wallet_id IS DISTINCT FROM m.wallet_identity_id)::text unread_count
      FROM community_memberships m
      JOIN wallet_identities w ON w.id=m.wallet_identity_id
      WHERE lower(w.wallet_address)=lower($1)
    `, [walletAddress]);
    const byRoom = new Map(personalized.rows.map((row) => [row.room_id, row]));
    const rowBySymbol = new Map(result.rows.map((row) => [row.symbol.toUpperCase(), row]));
    return rooms.map((room) => {
      const row = rowBySymbol.get(room.symbol.toUpperCase());
      const membership = row ? byRoom.get(row.room_id) : undefined;
      return {
        ...room,
        following: membership?.following ?? false,
        unreadCount: Number(membership?.unread_count ?? 0),
        ownedByCurrentUser: room.creator.toLowerCase() === walletAddress.toLowerCase(),
      };
    });
  }

  async getRoom(symbol: string, walletAddress?: `0x${string}`): Promise<CommunityRoomDetail | null> {
    await materializeCommunityState();
    const roomResult = await query<RoomRow>(`${ROOM_SQL} WHERE upper(t.symbol)=upper($1) AND r.archived_at IS NULL LIMIT 1`, [symbol]);
    const room = roomResult.rows[0] ? roomFrom(roomResult.rows[0]) : null;
    if (!room) return null;

    const messageResult = await query<{
      id: string;
      kind: CommunityMessage["kind"];
      body: string;
      created_at: Date;
      reply_to_id: string | null;
      wallet_address: string | null;
      verified_side: "buy" | "sell" | null;
      token_amount_raw: string | null;
      token_decimals: number;
    }>(`
      SELECT q.id,q.kind,q.body,q.created_at,q.reply_to_id,q.wallet_address,q.verified_side,q.token_amount_raw,q.token_decimals
      FROM (
        SELECT m.id,m.kind,m.body,m.created_at,m.reply_to_id,w.wallet_address,
               tr.side verified_side,tr.token_amount_raw::text,t.decimals token_decimals
        FROM community_messages m
        JOIN community_rooms r ON r.id=m.room_id
        JOIN tokens t ON t.id=r.token_id
        LEFT JOIN wallet_identities w ON w.id=m.author_wallet_id
        LEFT JOIN trades tr ON tr.id=m.verified_trade_id
        WHERE upper(t.symbol)=upper($1) AND m.moderated_at IS NULL
        ORDER BY m.created_at DESC
        LIMIT 250
      ) q
      ORDER BY q.created_at ASC
    `, [symbol]);

    const messages: CommunityMessage[] = messageResult.rows.map((message) => ({
      id: message.id,
      roomSymbol: room.symbol,
      kind: message.kind,
      authorLabel: message.wallet_address ? shortenAddress(message.wallet_address) : "System",
      ...(message.wallet_address ? { authorAddress: message.wallet_address } : {}),
      body: message.body,
      sentAt: message.created_at.toISOString(),
      ...(message.reply_to_id ? { replyToId: message.reply_to_id } : {}),
      ...(message.verified_side ? { verifiedTrade: { side: message.verified_side, amountLabel: message.token_amount_raw ? `${rawToNumber(message.token_amount_raw, message.token_decimals).toLocaleString("en-US", { maximumFractionDigits: 6 })} ${room.symbol}` : "Indexed trade" } } : {}),
      canReport: message.kind === "member",
    }));
    const pinnedAnnouncement = [...messages].reverse().find((message) => message.kind === "creator-announcement");

    let personalizedRoom = room;
    let connected = false;
    let isCreator = false;
    if (walletAddress) {
      connected = true;
      isCreator = room.creator.toLowerCase() === walletAddress.toLowerCase();
      const membership = await query<{ following: boolean; unread_count: string }>(`
        SELECT m.following,
               (SELECT COUNT(*) FROM community_messages cm WHERE cm.room_id=m.room_id AND cm.moderated_at IS NULL AND cm.created_at>COALESCE(m.last_read_at,to_timestamp(0)) AND cm.author_wallet_id IS DISTINCT FROM m.wallet_identity_id)::text unread_count
        FROM community_memberships m
        JOIN wallet_identities w ON w.id=m.wallet_identity_id
        WHERE m.room_id=$1 AND lower(w.wallet_address)=lower($2)
        LIMIT 1
      `, [roomResult.rows[0]!.room_id, walletAddress]);
      personalizedRoom = {
        ...room,
        following: membership.rows[0]?.following ?? false,
        unreadCount: Number(membership.rows[0]?.unread_count ?? 0),
        ownedByCurrentUser: isCreator,
      };
    }

    return {
      room: personalizedRoom,
      ...(pinnedAnnouncement ? { pinnedAnnouncement } : {}),
      messages,
      currentUser: { connected, ...(walletAddress ? { address: walletAddress } : {}), isCreator },
    };
  }

  async sendMessage(walletAddress: `0x${string}`, input: SendCommunityMessageInput) {
    const body = input.body.trim();
    if (!body || body.length > 280) throw new ApiValidationError("Message body must contain 1–280 characters.");

    const result = await withTransaction(async (client) => {
      const walletId = await ensureWalletIdentity(walletAddress);
      const room = await client.query<{ room_id: string; creator: string | null }>(`SELECT r.id room_id,w.wallet_address creator FROM community_rooms r JOIN tokens t ON t.id=r.token_id LEFT JOIN wallet_identities w ON w.id=t.creator_wallet_id WHERE upper(t.symbol)=upper($1) AND r.archived_at IS NULL`, [input.roomSymbol]);
      const row = room.rows[0];
      if (!row) throw new ApiValidationError("Community room was not found.");
      if (input.asCreatorAnnouncement && row.creator?.toLowerCase() !== walletAddress.toLowerCase()) throw new ApiForbiddenError("Only the token creator may post a creator announcement.");

      if (input.replyToId) {
        const reply = await client.query<{ id: string }>(`SELECT id FROM community_messages WHERE id=$1 AND room_id=$2 AND moderated_at IS NULL LIMIT 1`, [input.replyToId, row.room_id]);
        if (!reply.rows[0]) throw new ApiValidationError("Reply target is not an active message in this room.");
      }

      await client.query(`INSERT INTO community_memberships(room_id,wallet_identity_id,last_seen_at) VALUES($1,$2,now()) ON CONFLICT(room_id,wallet_identity_id) DO UPDATE SET last_seen_at=excluded.last_seen_at`, [row.room_id, walletId]);
      const message = await client.query<{ id: string }>(`INSERT INTO community_messages(room_id,author_wallet_id,kind,body,reply_to_id) VALUES($1,$2,$3,$4,$5) RETURNING id`, [row.room_id, walletId, input.asCreatorAnnouncement ? "creator-announcement" : "member", body, input.replyToId ?? null]);
      await client.query(`INSERT INTO outbox_events(topic,aggregate_key,payload) VALUES('community.message.created',$1,jsonb_build_object('messageId',$2,'roomSymbol',$3))`, [row.room_id, message.rows[0]!.id, input.roomSymbol.toUpperCase()]);
      return message.rows[0]!.id;
    });

    return { accepted: true, messageId: result };
  }

  async markRoomRead(walletAddress: `0x${string}`, symbol: string): Promise<{ accepted: boolean }> {
    const walletId = await ensureWalletIdentity(walletAddress);
    const room = await query<{ id: string }>(`SELECT r.id FROM community_rooms r JOIN tokens t ON t.id=r.token_id WHERE upper(t.symbol)=upper($1) AND r.archived_at IS NULL LIMIT 1`, [symbol]);
    if (!room.rows[0]) throw new ApiValidationError("Community room was not found.");
    await query(`INSERT INTO community_memberships(room_id,wallet_identity_id,last_seen_at,last_read_at) VALUES($1,$2,now(),now()) ON CONFLICT(room_id,wallet_identity_id) DO UPDATE SET last_seen_at=excluded.last_seen_at,last_read_at=excluded.last_read_at`, [room.rows[0].id, walletId]);
    return { accepted: true };
  }


  async setFollowing(walletAddress: `0x${string}`, symbol: string, following: boolean): Promise<{ accepted: boolean; following: boolean }> {
    const walletId = await ensureWalletIdentity(walletAddress);
    const room = await query<{ id: string }>(`SELECT r.id FROM community_rooms r JOIN tokens t ON t.id=r.token_id WHERE upper(t.symbol)=upper($1) AND r.archived_at IS NULL LIMIT 1`, [symbol]);
    if (!room.rows[0]) throw new ApiValidationError("Community room was not found.");
    await query(`INSERT INTO community_memberships(room_id,wallet_identity_id,following,last_seen_at) VALUES($1,$2,$3,now()) ON CONFLICT(room_id,wallet_identity_id) DO UPDATE SET following=excluded.following,last_seen_at=excluded.last_seen_at`, [room.rows[0].id, walletId, following]);
    return { accepted: true, following };
  }

  async reportMessage(walletAddress: `0x${string}`, messageId: string): Promise<{ accepted: boolean }> {
    const reporterId = await ensureWalletIdentity(walletAddress);
    const message = await query<{ id: string; author_wallet_id: string | null }>(`SELECT id,author_wallet_id FROM community_messages WHERE id=$1 AND moderated_at IS NULL`, [messageId]);
    if (!message.rows[0]) throw new ApiValidationError("Community message was not found.");
    if (message.rows[0].author_wallet_id === reporterId) throw new ApiValidationError("You cannot report your own message.");
    await query(`INSERT INTO moderation_reports(message_id,reporter_wallet_id,reason,status) VALUES($1,$2,'User report','pending') ON CONFLICT DO NOTHING`, [messageId, reporterId]);
    return { accepted: true };
  }
}
