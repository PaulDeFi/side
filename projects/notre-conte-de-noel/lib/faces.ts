export type DetectedFace = {
  id: string;
  src: string;
  warning?: string;
  blurry?: boolean;
  dark?: boolean;
  small?: boolean;
};

/** Variance of Laplacian on a face crop resized so the short side is 128 px. */
export const BLUR_VARIANCE_MIN = 14;
/** Recadrage d'analyse : jamais en dessous de 128 px (pas le 64 px de l'image entière). */
export const FACE_SHARP_EDGE = 128;
/** Côté du cadre visage dans l'image d'origine. En dessous, ressemblance fragile. */
export const FACE_MIN_EDGE = 160;
/** Luminance moyenne 0–255. En dessous, la photo est trop sombre. */
export const DARK_LUMA_MAX = 52;

export function meanLuma(data: Uint8ClampedArray): number {
  let sum = 0;
  const n = data.length / 4;
  for (let i = 0; i < data.length; i += 4) {
    sum += (data[i] + data[i + 1] + data[i + 2]) / 3;
  }
  return n ? sum / n : 0;
}

export function isSmallFace(box: { width: number; height: number }): boolean {
  return Math.min(box.width, box.height) < FACE_MIN_EDGE;
}

/** Avertissement doux : jamais bloquant. */
export function faceQualityWarning(opts: { blurry?: boolean; dark?: boolean; small?: boolean }): string | undefined {
  const bits: string[] = [];
  if (opts.small) bits.push("les visages paraissent un peu petits");
  if (opts.blurry) bits.push("elle paraît un peu floue");
  if (opts.dark) bits.push("elle paraît un peu sombre");
  if (!bits.length) return undefined;
  const lead = bits[0].charAt(0).toUpperCase() + bits[0].slice(1);
  const rest = bits.slice(1);
  const sentence = rest.length ? `${lead}, et ${rest.join(", ")}` : lead;
  return `${sentence}. Une photo plus nette, en pleine lumière, visages de face, aidera les personnages à vous ressembler. Vous pouvez continuer, ou en choisir une autre.`;
}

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

/** Affichage Qui est qui : 144 CSS px. Recadrage ≥ 512 px (référence identité + retina). */
export const FACE_DISPLAY_CSS = 144;
export const FACE_CROP_EDGE = 512;

export function isBlurrySample(data: Uint8ClampedArray, width: number, height: number): boolean {
  return laplacianVariance(data, width, height) < BLUR_VARIANCE_MIN;
}

/** Une alerte globale : union des défauts de tous les visages. */
export function facesQualityWarning(
  faces: { blurry?: boolean; dark?: boolean; small?: boolean; warning?: string }[],
): string | undefined {
  return faceQualityWarning({
    blurry: faces.some((face) => face.blurry),
    dark: faces.some((face) => face.dark),
    small: faces.some((face) => face.small),
  });
}

function sampleFace(
  bitmap: ImageBitmap,
  box: { x: number; y: number; width: number; height: number },
): { data: Uint8ClampedArray; width: number; height: number } | null {
  const canvas = document.createElement("canvas");
  const scale = FACE_SHARP_EDGE / Math.max(1, Math.min(box.width, box.height));
  canvas.width = Math.max(FACE_SHARP_EDGE, Math.round(box.width * scale));
  canvas.height = Math.max(FACE_SHARP_EDGE, Math.round(box.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(bitmap, box.x, box.y, box.width, box.height, 0, 0, canvas.width, canvas.height);
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return { data: image.data, width: canvas.width, height: canvas.height };
}

function cropToDataUrl(
  bitmap: ImageBitmap,
  box: { x: number; y: number; width: number; height: number },
): string {
  const pad = 0.4;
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

function qualityFromSample(
  bitmap: ImageBitmap,
  box: { x: number; y: number; width: number; height: number },
): { blurry: boolean; dark: boolean; small: boolean } {
  const small = isSmallFace(box);
  const sample = sampleFace(bitmap, box);
  if (!sample) return { blurry: false, dark: false, small };
  return {
    blurry: isBlurrySample(sample.data, sample.width, sample.height),
    dark: meanLuma(sample.data) < DARK_LUMA_MAX,
    small,
  };
}

export async function facesFromFile(file: File): Promise<{ faces: DetectedFace[]; blurry: boolean }> {
  const bitmap = await createImageBitmap(file);
  const boxes = await detectBoxes(bitmap);
  const faces: DetectedFace[] = [];
  if (boxes.length === 0) {
    const quality = qualityFromSample(bitmap, { x: 0, y: 0, width: bitmap.width, height: bitmap.height });
    const warning =
      faceQualityWarning(quality) ||
      "Nous n'avons pas détecté de visage. Vous pouvez quand même l'attribuer, ou changer de photo.";
    faces.push({
      id: crypto.randomUUID(),
      src: cropToDataUrl(bitmap, { x: 0, y: 0, width: bitmap.width, height: bitmap.height }),
      warning,
      ...quality,
    });
  } else {
    for (const box of boxes) {
      const quality = qualityFromSample(bitmap, box);
      faces.push({
        id: crypto.randomUUID(),
        src: cropToDataUrl(bitmap, box),
        warning: faceQualityWarning(quality),
        ...quality,
      });
    }
  }
  bitmap.close();
  return { faces, blurry: faces.some((face) => face.blurry) };
}
