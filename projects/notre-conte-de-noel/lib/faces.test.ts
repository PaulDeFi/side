import assert from "node:assert/strict";
import { test } from "node:test";
import { laplacianVariance } from "./faces.ts";

test("une image unie a une variance nulle, un damier a du contraste", () => {
  const flat = new Uint8ClampedArray(8 * 8 * 4);
  for (let i = 0; i < flat.length; i += 4) {
    flat[i] = 80;
    flat[i + 1] = 80;
    flat[i + 2] = 80;
    flat[i + 3] = 255;
  }
  assert.equal(laplacianVariance(flat, 8, 8), 0);

  const checker = new Uint8ClampedArray(8 * 8 * 4);
  for (let y = 0; y < 8; y += 1) {
    for (let x = 0; x < 8; x += 1) {
      const v = (x + y) % 2 === 0 ? 0 : 255;
      const i = (y * 8 + x) * 4;
      checker[i] = v;
      checker[i + 1] = v;
      checker[i + 2] = v;
      checker[i + 3] = 255;
    }
  }
  assert.ok(laplacianVariance(checker, 8, 8) > 18);
});
