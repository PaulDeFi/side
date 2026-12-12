export type DetectedFace = {
  id: string;
  src: string;
  warning?: string;
};

const BLUR_MIN = 18;

export function laplacianVariance(data: Uint8ClampedArray, width: number, height: number): number {
  let sum = 0;
  let sumSq = 0;
  let n = 0;
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const i = (y * width + x) * 4;
      const c = (data[i] + data[i + 1] + data[i + 2]) / 3;
      const up = ((y - 1) * width + x) * 4;
      const down = ((y + 1) * width + x) * 4;
      const left = (y * width + (x - 1)) * 4;
      const right = (y * width + (x + 1)) * 4;
      const u = (data[up] + data[up + 1] + data[up + 2]) / 3;
      const d = (data[down] + data[down + 1] + data[down + 2]) / 3;
      const l = (data[left] + data[left + 1] + data[left + 2]) / 3;
      const r = (data[right] + data[right + 1] + data[right + 2]) / 3;
      const lap = u + d + l + r - 4 * c;
      sum += lap;
      sumSq += lap * lap;
      n += 1;
    }
  }
  if (!n) return 0;
  const mean = sum / n;
  return sumSq / n - mean * mean;
}

/** Affichage Qui est qui : 144 CSS px. Recadrage à 2× pour l'écran retina. */
export const FACE_DISPLAY_CSS = 144;
export const FACE_CROP_EDGE = FACE_DISPLAY_CSS * 2;

function cropToDataUrl(
  bitmap: ImageBitmap,
  box: { x: number; y: number; width: number; height: number },
): string {
  const pad = 0.18;
  const x = Math.max(0, box.x - box.width * pad);
  const y = Math.max(0, box.y - box.height * pad);
  const w = Math.min(bitmap.width - x, box.width * (1 + pad * 2));
  const h = Math.min(bitmap.height - y, box.height * (1 + pad * 2));
  const canvas = document.createElement("canvas");
  const scale = FACE_CROP_EDGE / Math.max(w, h);
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.drawImage(bitmap, x, y, w, h, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.86);
}

type Box = { x: number; y: number; width: number; height: number };

async function nativeFaceBoxes(bitmap: ImageBitmap): Promise<Box[]> {
  const FaceDetectorCtor = (
    window as Window & { FaceDetector?: new (opts?: { fastMode?: boolean; maxDetectedFaces?: number }) => { detect: (img: ImageBitmap) => Promise<{ boundingBox: DOMRectReadOnly }[]> } }
  ).FaceDetector;
  if (!FaceDetectorCtor) return [];
  try {
    const detector = new FaceDetectorCtor({ fastMode: true, maxDetectedFaces: 8 });
    const hits = await detector.detect(bitmap);
    return hits
      .map((hit) => ({
        x: hit.boundingBox.x,
        y: hit.boundingBox.y,
        width: hit.boundingBox.width,
        height: hit.boundingBox.height,
      }))
      .filter((box) => box.width > 0 && box.height > 0);
  } catch {
    return [];
  }
}

async function detectBoxes(bitmap: ImageBitmap): Promise<Box[]> {
  const native = await nativeFaceBoxes(bitmap);
  if (native.length) return native;
  try {
    const { mediaPipeFaceBoxes } = await import("./faces-mediapipe.ts");
    return await mediaPipeFaceBoxes(bitmap);
  } catch {
    return [];
  }
}

export async function facesFromFile(file: File): Promise<{ faces: DetectedFace[]; blurry: boolean }> {
  const bitmap = await createImageBitmap(file);
  const sample = document.createElement("canvas");
  const sw = 64;
  const sh = Math.max(1, Math.round((bitmap.height / bitmap.width) * sw));
  sample.width = sw;
  sample.height = sh;
  const sctx = sample.getContext("2d");
  if (!sctx) {
    bitmap.close();
    throw new Error("Nous n'avons pas pu analyser cette photo.");
  }
  sctx.drawImage(bitmap, 0, 0, sw, sh);
  const pixels = sctx.getImageData(0, 0, sw, sh).data;
  const blurry = laplacianVariance(pixels, sw, sh) < BLUR_MIN;
  const boxes = await detectBoxes(bitmap);
  const faces: DetectedFace[] = [];
  if (boxes.length === 0) {
    faces.push({
      id: crypto.randomUUID(),
      src: cropToDataUrl(bitmap, { x: 0, y: 0, width: bitmap.width, height: bitmap.height }),
      warning: blurry
        ? "Cette photo paraît floue, et nous n'y voyons pas de visage net."
        : "Nous n'avons pas détecté de visage. Vous pouvez quand même l'attribuer.",
    });
  } else {
    for (const box of boxes) {
      faces.push({
        id: crypto.randomUUID(),
        src: cropToDataUrl(bitmap, box),
        warning: blurry ? "Cette photo paraît floue." : undefined,
      });
    }
  }
  bitmap.close();
  return { faces, blurry };
}
