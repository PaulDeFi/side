/** Chargé seulement à l'étape photo. WASM depuis le CDN, modèle auto-hébergé. */

const WASM_ROOT = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.32/wasm";
const MODEL_SRC = "/mediapipe/blaze_face_short_range.tflite";

type Box = { x: number; y: number; width: number; height: number };

type MpDetector = {
  detect: (image: HTMLCanvasElement) => {
    detections: { boundingBox?: { originX: number; originY: number; width: number; height: number } }[];
  };
};

let detectorPromise: Promise<MpDetector | null> | null = null;

function bitmapToCanvas(bitmap: ImageBitmap): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(bitmap, 0, 0);
  return canvas;
}

async function loadDetector(): Promise<MpDetector | null> {
  if (typeof window === "undefined") return null;
  const vision = await import("@mediapipe/tasks-vision");
  const fileset = await vision.FilesetResolver.forVisionTasks(WASM_ROOT);
  return vision.FaceDetector.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: MODEL_SRC },
    runningMode: "IMAGE",
    minDetectionConfidence: 0.5,
  });
}

export async function mediaPipeFaceBoxes(bitmap: ImageBitmap): Promise<Box[]> {
  if (!detectorPromise) detectorPromise = loadDetector().catch(() => null);
  const detector = await detectorPromise;
  if (!detector) return [];
  const canvas = bitmapToCanvas(bitmap);
  const hits = detector.detect(canvas).detections ?? [];
  return hits
    .map((hit) => hit.boundingBox)
    .filter((box): box is NonNullable<typeof box> => Boolean(box && box.width > 0 && box.height > 0))
    .map((box) => ({
      x: box.originX,
      y: box.originY,
      width: box.width,
      height: box.height,
    }));
}
