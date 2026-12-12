import assert from "node:assert/strict";
import { test } from "node:test";
import {
  GOLD,
  GOLD_INK,
  HOLLY,
  MUTED_BG,
  MUTED_FG,
  PINE,
  WHITE,
  contrastRatio,
  hexToRgb,
  meetsAaNormalText,
} from "./color.ts";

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

test("gris sur vert pâle et or sur blanc passent AA", () => {
  assert.equal(MUTED_FG, "#5f686f");
  assert.equal(GOLD_INK, "#8a6c12");
  assert.ok(meetsAaNormalText(MUTED_FG, MUTED_BG), `muted ${contrastRatio(MUTED_FG, MUTED_BG)}`);
  assert.ok(meetsAaNormalText(MUTED_FG, WHITE));
  assert.ok(meetsAaNormalText(GOLD_INK, WHITE), `gold ${contrastRatio(GOLD_INK, WHITE)}`);
});
