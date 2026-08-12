import assert from "node:assert/strict";
import test from "node:test";
import { outboxRetryDelaySeconds } from "../src/server/workers/OutboxWorker";

test("outbox retry delay grows exponentially and caps at five minutes",()=>{
  assert.equal(outboxRetryDelaySeconds(1),2);
  assert.equal(outboxRetryDelaySeconds(2),4);
  assert.equal(outboxRetryDelaySeconds(8),256);
  assert.equal(outboxRetryDelaySeconds(9),300);
  assert.equal(outboxRetryDelaySeconds(100),300);
});
