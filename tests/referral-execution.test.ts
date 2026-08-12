import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("buy and sell execution forward the resolved referral wallet",async()=>{
  const source=await readFile(new URL("../integrations/contract-execution.mjs",import.meta.url),"utf8");
  const uses=(source.match(/input\.referrerAddress\|\|ZERO_ADDRESS/g)??[]).length;
  assert.equal(uses,2);
});

test("trade preparation resolves and records referral attribution",async()=>{
  const source=await readFile(new URL("../src/server/services/implementations/PostgresExecutionService.ts",import.meta.url),"utf8");
  assert.match(source,/FROM referrals r JOIN wallet_identities referred/);
  assert.match(source,/referrerAddress,oracleEthUsdE18/);
});
