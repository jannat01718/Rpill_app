import assert from "node:assert/strict";
import test from "node:test";
import { configuredIndexerChainIds } from "../src/server/indexer/configuredChains";

test("indexer worker runs only chains present in watch configuration",()=>{
  assert.deepEqual(configuredIndexerChainIds('{"11155111":{"addresses":["0x1"]}}',[11155111,8453,4663]),[11155111]);
});

test("indexer configuration rejects invalid or empty chain maps",()=>{
  assert.throws(()=>configuredIndexerChainIds("{}",[11155111]),/invalid chain ID/);
  assert.throws(()=>configuredIndexerChainIds('{"not-a-chain":{}}',[11155111]),/invalid chain ID/);
});
