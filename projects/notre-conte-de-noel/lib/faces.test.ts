import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { MEDIAPIPE_WASM_ROOT } from "./faces-mediapipe.ts";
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

test("MediaPipe est auto-hébergé, sans CDN", () => {
  assert.equal(MEDIAPIPE_WASM_ROOT, "/mediapipe/wasm");
  const root = fileURLToPath(new URL("../public/mediapipe/wasm", import.meta.url));
  for (const name of [
    "vision_wasm_internal.js",
    "vision_wasm_internal.wasm",
    "vision_wasm_nosimd_internal.js",
    "vision_wasm_nosimd_internal.wasm",
  ]) {
    assert.equal(existsSync(`${root}/${name}`), true, name);
  }
  const csp = readFileSync(new URL("../next.config.ts", import.meta.url), "utf8");
  assert.doesNotMatch(csp, /jsdelivr/);
  assert.match(csp, /wasm-unsafe-eval/);
  assert.match(csp, /worker-src 'self' blob:/);
  const loader = readFileSync(new URL("./faces-mediapipe.ts", import.meta.url), "utf8");
  assert.match(loader, /delegate:\s*"CPU"/);
});
