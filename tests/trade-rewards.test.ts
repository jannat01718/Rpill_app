import assert from"node:assert/strict";import test from"node:test";import{getTradePointsEligibility}from"../src/domain/rewards";
test("an eligible confirmed-size trade previews 20 points",()=>{const r=getTradePointsEligibility(0.025,2000,0);assert.equal(r.eligible,true);assert.equal(r.points,20);assert.equal(r.tradeUsd,50);});
test("minimum trade and daily cap are enforced",()=>{assert.equal(getTradePointsEligibility(0.01,2000,0).reason,"minimum");assert.equal(getTradePointsEligibility(0.025,2000,10).reason,"daily-cap");});
