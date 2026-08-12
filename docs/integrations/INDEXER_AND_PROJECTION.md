# Indexer and projection

Two indexer source modes are supported:

1. Trusted custom `RPILL_INDEXER_ADAPTER_MODULE` implementing `IndexerSource`.
2. Built-in Viem raw-log source configured with `RPILL_INDEXER_WATCH_CONFIG_JSON`.

The built-in source stores finalized raw logs only. Example shape (replace placeholders with real addresses):

```json
{
  "8453": {
    "addresses": ["<verified-contract-address>"],
    "confirmations": 12,
    "rpcUrl": "<trusted-rpc-url>"
  }
}
```

Application-specific ABI decoding is intentionally separate. `RPILL_CHAIN_PROJECTOR_MODULE` may decode the stored events and update tokens, trades, balances, snapshots, vesting and rewards through the supplied projection database interface.

This separation keeps generic reorg/finality ingestion independent from protocol-specific event semantics.
