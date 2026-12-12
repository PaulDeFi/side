import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  BLUR_VARIANCE_MIN,
  DARK_LUMA_MAX,
  FACE_CROP_EDGE,
  FACE_DISPLAY_CSS,
  FACE_MIN_EDGE,
  FACE_SHARP_EDGE,
  faceQualityWarning,
  facesQualityWarning,
  isBlurrySample,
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

function rgba(width: number, height: number, at: (x: number, y: number) => number): Uint8ClampedArray {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const v = at(x, y);
      const i = (y * width + x) * 4;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
  }
  return data;
}

/** Flou gaussien séparable (approximation) sur un canal recopié RGB. */
function gaussianBlur(src: Uint8ClampedArray, width: number, height: number, sigma: number): Uint8ClampedArray {
  const radius = Math.max(1, Math.ceil(sigma * 3));
  const kernel: number[] = [];
  let ksum = 0;
  for (let i = -radius; i <= radius; i += 1) {
    const w = Math.exp(-(i * i) / (2 * sigma * sigma));
    kernel.push(w);
    ksum += w;
  }
  for (let i = 0; i < kernel.length; i += 1) kernel[i] /= ksum;
  const tmp = new Float32Array(width * height);
  const out = new Uint8ClampedArray(src.length);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let acc = 0;
      for (let k = -radius; k <= radius; k += 1) {
        const xx = Math.min(width - 1, Math.max(0, x + k));
        acc += src[(y * width + xx) * 4] * kernel[k + radius];
      }
      tmp[y * width + x] = acc;
    }
  }
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let acc = 0;
      for (let k = -radius; k <= radius; k += 1) {
        const yy = Math.min(height - 1, Math.max(0, y + k));
        acc += tmp[yy * width + x] * kernel[k + radius];
      }
      const v = Math.round(acc);
      const i = (y * width + x) * 4;
      out[i] = v;
      out[i + 1] = v;
      out[i + 2] = v;
      out[i + 3] = 255;
    }
  }
  return out;
}

test("une image unie a une variance nulle, un damier a du contraste", () => {
  const flat = rgba(8, 8, () => 80);
  assert.equal(laplacianVariance(flat, 8, 8), 0);

  const checker = rgba(8, 8, (x, y) => ((x + y) % 2 === 0 ? 0 : 255));
  assert.ok(laplacianVariance(checker, 8, 8) > BLUR_VARIANCE_MIN);
});

test("flou fort (sigma 25 et 60) sur un crop 128 px : alerte, photo nette : pas d'alerte", () => {
  assert.equal(FACE_SHARP_EDGE, 128);
  const w = FACE_SHARP_EDGE;
  const sharp = rgba(w, w, (x, y) => {
    const cx = x - w / 2;
    const cy = y - w / 2;
    const r = Math.hypot(cx, cy);
    if (r < 36) return 210;
    if (r < 40) return 20;
    const eye = Math.hypot(cx + 12, cy + 8) < 5 || Math.hypot(cx - 12, cy + 8) < 5;
    return eye ? 15 : 160;
  });
  assert.equal(isBlurrySample(sharp, w, w), false);
  assert.ok(laplacianVariance(sharp, w, w) >= BLUR_VARIANCE_MIN);

  const sigma25 = gaussianBlur(sharp, w, w, 25);
  const sigma60 = gaussianBlur(sharp, w, w, 60);
  assert.equal(isBlurrySample(sigma25, w, w), true, `sigma25 var=${laplacianVariance(sigma25, w, w)}`);
  assert.equal(isBlurrySample(sigma60, w, w), true, `sigma60 var=${laplacianVariance(sigma60, w, w)}`);
  assert.ok(facesQualityWarning([{ blurry: true }])?.includes("floue"));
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
  assert.match(csp, /const scriptEval = isDev \? " 'unsafe-eval'" : ""/);
  const productionCsp = csp.replace(/const scriptEval = isDev \? " 'unsafe-eval'" : "";/, "");
  assert.ok(!productionCsp.replaceAll("'wasm-unsafe-eval'", "").includes("'unsafe-eval'"));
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
