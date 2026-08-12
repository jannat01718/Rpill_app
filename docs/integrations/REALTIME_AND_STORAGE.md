# Realtime delivery and object storage

## Realtime

Outbox events are sent to `RPILL_REALTIME_WEBHOOK_URL`. Each request includes:

- `x-rpill-timestamp`
- `x-rpill-signature: sha256=<HMAC>`

The signature is HMAC-SHA256 over `<timestamp>.<raw-json-body>` using `RPILL_REALTIME_WEBHOOK_SECRET`.

Outbox rows use a 30-second delivery lease. Delivery is at-least-once; consumers should deduplicate by event `id`.

## Object storage

Production object storage uses the S3-compatible SigV4 implementation in `S3CompatibleObjectStorage`.

Required values:

- endpoint
- bucket
- region
- access key ID
- secret access key
- optional session token

Uploads verify the caller-supplied SHA-256 before storage. Read access uses bounded presigned GET URLs. Local filesystem storage remains development-only and is rejected by production environment validation.
