import assert from "node:assert/strict";
import { test } from "node:test";
import { squarify } from "./squarify.ts";

test("squarify: areas match the values and the boxes stay inside the frame without overlapping", () => {
  const values = [2180, 1730, 1050, 621.14, 536, 446, 331];
  const total = values.reduce((a, b) => a + b, 0);
  const e = 1e-6;
  for (const aspect of [2.2, 0.65]) {
    const boxes = squarify(values, aspect);
    assert.equal(boxes.length, values.length);
    boxes.forEach((b, i) => {
      assert.ok(Math.abs((b.w * b.h) / 1e4 - values[i] / total) < e);
      assert.ok(b.x >= -e && b.y >= -e && b.x + b.w <= 100 + e && b.y + b.h <= 100 + e);
      for (const o of boxes.slice(i + 1))
        assert.ok(b.x + b.w <= o.x + e || o.x + o.w <= b.x + e || b.y + b.h <= o.y + e || o.y + o.h <= b.y + e);
    });
  }
  assert.deepEqual(squarify([], 2), []);
});
