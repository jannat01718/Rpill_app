# Realtime contract

Stage 15 defines transport-neutral topics and events in `src/server/realtime/events.ts`.

Production requirements:

- Authenticate room subscriptions against the current wallet session.
- A client cannot self-declare a verified trade; `verified-trade` messages are emitted only after the indexer has reconciled an on-chain trade.
- Message IDs are server-generated and persistence succeeds before broadcast.
- Reconnect uses a server cursor or timestamp; clients must tolerate duplicate delivery.
- Moderated/deleted messages are represented by moderation events rather than silently disappearing from audit history.
- Presence counts are ephemeral and must not be treated as financial/business truth.

The actual WebSocket/SSE provider is intentionally not chosen in Stage 15.
