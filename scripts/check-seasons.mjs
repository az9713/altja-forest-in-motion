import assert from "node:assert/strict";
import { seasonWeights, SEASON_DURATION } from "../src/seasons.js";
assert.equal(SEASON_DURATION, 40);
for (let i = 0; i <= 4000; i++) {
  const t = i / 100,
    w = seasonWeights(t);
  assert(
    w.every((x) => x >= 0 && x <= 1),
    "Valid seasonal weights",
  );
  assert(
    Math.abs(w.reduce((a, b) => a + b, 0) - 1) < 1e-12,
    "Weights form a partition of unity",
  );
  if (i)
    assert(
      w.every((x, j) => Math.abs(x - seasonWeights(t - 0.01)[j]) < 0.004),
      "No seasonal jump at any timeline sample",
    );
}
for (const t of [6, 10, 16, 20, 26, 31]) {
  const h = 1e-4,
    a = seasonWeights(t - h),
    b = seasonWeights(t),
    c = seasonWeights(t + h);
  assert(
    b.every((x, j) => Math.abs((c[j] - x) / h - (x - a[j]) / h) < 1e-4),
    "First derivative continuous at hold/transition boundary",
  );
}
assert.deepEqual(seasonWeights(0), [1, 0, 0, 0]);
assert.deepEqual(seasonWeights(40), [0, 0, 0, 1]);
console.log(
  "Season weights stay normalized, bounded, continuous and C1 across the 40-second timeline.",
);
