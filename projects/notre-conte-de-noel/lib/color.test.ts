import assert from "node:assert/strict";
import { test } from "node:test";
import { GOLD, HOLLY, PINE, WHITE, contrastRatio, hexToRgb, meetsAaNormalText } from "./color.ts";

test("le vert sapin passe AA sur blanc, le rouge aussi", () => {
  assert.equal(PINE, "#1b4d36");
  assert.ok(contrastRatio(PINE, WHITE) >= 4.5, `pine ${contrastRatio(PINE, WHITE)}`);
  assert.ok(meetsAaNormalText(PINE, WHITE));
  assert.ok(meetsAaNormalText(WHITE, PINE));
  assert.ok(meetsAaNormalText(HOLLY, WHITE));
  assert.deepEqual(hexToRgb(PINE), [27, 77, 54]);
  assert.deepEqual(hexToRgb(HOLLY), [200, 16, 46]);
  assert.equal(GOLD, "#c9a227");
});
