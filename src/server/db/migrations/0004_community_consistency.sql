BEGIN;

DELETE FROM community_messages newer
USING community_messages older
WHERE newer.verified_trade_id IS NOT NULL
  AND newer.verified_trade_id = older.verified_trade_id
  AND (newer.created_at > older.created_at OR (newer.created_at = older.created_at AND newer.id::text > older.id::text));

CREATE UNIQUE INDEX IF NOT EXISTS community_messages_verified_trade_uq
  ON community_messages (verified_trade_id)
  WHERE verified_trade_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS community_memberships_wallet_following_idx
  ON community_memberships (wallet_identity_id, following, room_id);

CREATE INDEX IF NOT EXISTS community_memberships_wallet_read_idx
  ON community_memberships (wallet_identity_id, room_id, last_read_at);

COMMIT;
