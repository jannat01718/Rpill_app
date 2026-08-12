import assert from "node:assert/strict";
import test from "node:test";
import { isAbsolute, join } from "node:path";
import { isSafeConfiguredModulePath, resolveConfiguredModulePath } from "../src/server/config/modulePath";

test("project-relative integration module paths resolve inside the project root",()=>{
  const resolved=resolveConfiguredModulePath("integrations/contract-execution.mjs","RPILL_CONTRACT_EXECUTION_MODULE");
  assert.equal(isAbsolute(resolved),true);
  assert.equal(resolved,join(process.cwd(),"integrations/contract-execution.mjs"));
  assert.equal(isSafeConfiguredModulePath("integrations/contract-execution.mjs"),true);
});

test("relative module traversal is rejected",()=>{
  assert.equal(isSafeConfiguredModulePath("../outside.mjs"),false);
  assert.throws(()=>resolveConfiguredModulePath("../outside.mjs","RPILL_CONTRACT_EXECUTION_MODULE"));
});
