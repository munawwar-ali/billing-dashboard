import assert from "node:assert/strict";
import { priceCalls } from "./pricing.mjs";

for (const [calls, total] of [[0, 0], [10_000, 0], [10_001, 0], [48_200, 38.2], [100_000, 90], [150_000, 115]]) {
  assert.equal(priceCalls(calls).total, total, `${calls} calls`);
}
assert.equal(priceCalls(150_000).lines.reduce((n, l) => n + l.qty, 0), 150_000);
console.log("pricing ok");
