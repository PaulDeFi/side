/** Chargé seulement à l'étape photo. WASM, JS et modèle auto-hébergés. Délégué CPU (sans GPU). */

export const MEDIAPIPE_WASM_ROOT = "/mediapipe/wasm";
export const DETECT_MAX_EDGE = 1024;
export const MIN_DETECTION_CONFIDENCE = 0.35;
/** Premier chargement : CPU. Pas un repli GPU. Le graphe WASM tente quand même WebGL2. */
export const MEDIAPIPE_DELEGATE = "CPU" as const;
const MODEL_SRC = "/mediapipe/blaze_face_short_range.tflite";

export const FACE_DETECTOR_OPTIONS = {
  baseOptions: {
    modelAssetPath: MODEL_SRC,
    delegate: MEDIAPIPE_DELEGATE,
  },
  runningMode: "IMAGE" as const,
  minDetectionConfidence: MIN_DETECTION_CONFIDENCE,
};

export type Box = { x: number; y: number; width: number; height: number };

type MpDetector = {
  detect: (image: HTMLCanvasElement) => {
    detections: { boundingBox?: { originX: number; originY: number; width: number; height: number } }[];
  };
};

let detectorPromise: Promise<MpDetector | null> | null = null;

export function detectionCanvasSize(
  width: number,
  height: number,
  maxEdge = DETECT_MAX_EDGE,
): { width: number; height: number; scale: number } {
  const scale = maxEdge / Math.max(width, height, 1);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
    scale,
  };
}

/** Fenêtres carrées qui couvrent une photo de groupe (ex. 3 visages côte à côte). */
export function tileWindows(width: number, height: number): Box[] {
  const tiles: Box[] = [{ x: 0, y: 0, width, height }];
  const long = Math.max(width, height);
  const short = Math.min(width, height);
  if (long / Math.max(short, 1) < 1.35) return tiles;
  const win = short;
  if (width >= height) {
    const xs = [0, Math.round((width - win) / 2), width - win];
    for (const x of xs) tiles.push({ x: Math.max(0, x), y: 0, width: win, height });
  } else {
    const ys = [0, Math.round((height - win) / 2), height - win];
    for (const y of ys) tiles.push({ x: 0, y: Math.max(0, y), width, height: win });
  }
  return tiles;
}

export function boxIou(a: Box, b: Box): number {
  const x1 = Math.max(a.x, b.x);
  const y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.width, b.x + b.width);
  const y2 = Math.min(a.y + a.height, b.y + b.height);
  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  const union = a.width * a.height + b.width * b.height - inter;
  return union <= 0 ? 0 : inter / union;
}

export function mergeFaceBoxes(boxes: Box[], threshold = 0.4): Box[] {
  const sorted = [...boxes].sort((a, b) => b.width * b.height - a.width * a.height);
  const kept: Box[] = [];
  for (const box of sorted) {
    if (kept.some((other) => boxIou(other, box) > threshold)) continue;
    kept.push(box);
  }
  return kept.sort((a, b) => a.x - b.x || a.y - b.y);
}

function bitmapToDetectionCanvas(bitmap: ImageBitmap): { canvas: HTMLCanvasElement; scale: number } {
  const size = detectionCanvasSize(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(bitmap, 0, 0, size.width, size.height);
  return { canvas, scale: size.scale };
}

function boxesFromDetector(detector: MpDetector, canvas: HTMLCanvasElement): Box[] {
  try {
    return (detector.detect(canvas).detections ?? [])
      .map((hit) => hit.boundingBox)
      .filter((box): box is NonNullable<typeof box> => Boolean(box && box.width > 0 && box.height > 0))
      .map((box) => ({
        x: box.originX,
        y: box.originY,
        width: box.width,
        height: box.height,
      }));
  } catch (error) {
    console.warn("[faces] detect a échoué", error);
    return [];
  }
}

function detectOnTiles(detector: MpDetector, canvas: HTMLCanvasElement): Box[] {
  const found: Box[] = [];
  const scratch = document.createElement("canvas");
  const ctx = scratch.getContext("2d", { willReadFrequently: true });
  if (!ctx) return boxesFromDetector(detector, canvas);
  for (const tile of tileWindows(canvas.width, canvas.height)) {
    scratch.width = tile.width;
    scratch.height = tile.height;
    ctx.drawImage(canvas, tile.x, tile.y, tile.width, tile.height, 0, 0, tile.width, tile.height);
    for (const box of boxesFromDetector(detector, scratch)) {
      found.push({ x: box.x + tile.x, y: box.y + tile.y, width: box.width, height: box.height });
    }
  }
  return mergeFaceBoxes(found);
}

async function loadDetector(): Promise<MpDetector | null> {
  const vision = await import("@mediapipe/tasks-vision");
  const fileset = await vision.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_ROOT);
  console.log("[faces] MediaPipe baseOptions", JSON.stringify(FACE_DETECTOR_OPTIONS.baseOptions));
  try {
    return await vision.FaceDetector.createFromOptions(fileset, FACE_DETECTOR_OPTIONS);
  } catch (error) {
    console.warn("[faces] MediaPipe CPU createFromOptions a échoué", error);
    return null;
  }
}

async function getDetector(): Promise<MpDetector | null> {
  if (!detectorPromise) detectorPromise = loadDetector();
  return detectorPromise;
}

/** Précharge WASM + modèle avant l'étape photo. */
export function warmFaceDetector(): void {
  void getDetector();
}

export async function mediaPipeFaceBoxes(bitmap: ImageBitmap): Promise<Box[]> {
  const detector = await getDetector();
  if (!detector) {
    console.log("[faces] detections=0 delegate=" + MEDIAPIPE_DELEGATE + " reason=no-detector");
    return [];
  }
  const { canvas, scale } = bitmapToDetectionCanvas(bitmap);
  const hits = detectOnTiles(detector, canvas);
  console.log("[faces] detections=" + hits.length + " delegate=" + MEDIAPIPE_DELEGATE);
  return hits.map((box) => ({
    x: box.x / scale,
    y: box.y / scale,
    width: box.width / scale,
    height: box.height / scale,
  }));
}
