import assert from "node:assert/strict";import test from "node:test";import{inspectImageBytes}from"../src/server/storage/imageInspection";
test("PNG dimensions are read from trusted file bytes",()=>{const b=new Uint8Array(24);b.set([0x89,0x50,0x4e,0x47],0);b.set([0x49,0x48,0x44,0x52],12);b.set([0,0,1,0,0,0,0,128],16);assert.deepEqual(inspectImageBytes(b),{contentType:"image/png",width:256,height:128,extension:"png"});});
test("non-image bytes are rejected",()=>assert.throws(()=>inspectImageBytes(new Uint8Array([1,2,3])),/not a supported/));
