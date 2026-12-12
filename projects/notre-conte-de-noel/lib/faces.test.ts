import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  DARK_LUMA_MAX,
  FACE_CROP_EDGE,
  FACE_DISPLAY_CSS,
  FACE_MIN_EDGE,
  faceQualityWarning,
  isSmallFace,
  laplacianVariance,
  meanLuma,
} from "./faces.ts";
import {
  DETECT_MAX_EDGE,
  FACE_DETECTOR_OPTIONS,
  MEDIAPIPE_DELEGATE,
  MEDIAPIPE_WASM_ROOT,
  MIN_DETECTION_CONFIDENCE,
  detectionCanvasSize,
  mergeFaceBoxes,
  tileWindows,
} from "./faces-mediapipe.ts";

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

test("qualité photo : visage trop petit, flou ou sombre, sans bloquer", () => {
  assert.equal(FACE_MIN_EDGE, 160);
  assert.equal(isSmallFace({ width: 80, height: 90 }), true);
  assert.equal(isSmallFace({ width: 200, height: 180 }), false);
  const dark = new Uint8ClampedArray(4 * 4 * 4);
  for (let i = 0; i < dark.length; i += 4) {
    dark[i] = 20;
    dark[i + 1] = 18;
    dark[i + 2] = 16;
    dark[i + 3] = 255;
  }
  assert.ok(meanLuma(dark) < DARK_LUMA_MAX);
  const warning = faceQualityWarning({ small: true, blurry: true, dark: true });
  assert.match(warning || "", /visages paraissent un peu petits/i);
  assert.match(warning || "", /floue/);
  assert.match(warning || "", /sombre/);
  assert.match(warning || "", /Vous pouvez continuer/);
  assert.equal(faceQualityWarning({}), undefined);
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
  assert.equal(MEDIAPIPE_DELEGATE, "CPU");
  assert.equal(FACE_DETECTOR_OPTIONS.baseOptions.delegate, "CPU");
  assert.match(loader, /delegate:\s*MEDIAPIPE_DELEGATE/);
  assert.doesNotMatch(loader, /loadDetector\("GPU"\)/);
  assert.equal(FACE_DISPLAY_CSS, 144);
  assert.equal(FACE_CROP_EDGE, 512);
  assert.equal(DETECT_MAX_EDGE, 1024);
  assert.ok(MIN_DETECTION_CONFIDENCE < 0.5);
  const scaled = detectionCanvasSize(1260, 520);
  assert.equal(scaled.width, 1024);
  assert.equal(scaled.height, Math.round((520 * 1024) / 1260));
  const tiles = tileWindows(1024, 423);
  assert.ok(tiles.length >= 3);
  assert.equal(tiles[0].width, 1024);
  const merged = mergeFaceBoxes([
    { x: 0, y: 0, width: 100, height: 100 },
    { x: 10, y: 10, width: 90, height: 90 },
    { x: 400, y: 0, width: 100, height: 100 },
  ]);
  assert.equal(merged.length, 2);
});
