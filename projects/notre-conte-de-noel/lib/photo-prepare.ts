import { isHeicFile } from "./heic.ts";

export const PHOTO_MAX_BYTES = 25_000_000;
export const PHOTO_MAX_EDGE = 2000;

export function photoTooHeavy(size: number): string | null {
  if (size > PHOTO_MAX_BYTES) return "Photo trop lourde (25 Mo maximum).";
  return null;
}

function canvasToJpeg(canvas: HTMLCanvasElement, quality = 0.88): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) reject(new Error("Nous n'avons pas pu compresser cette photo."));
      else resolve(blob);
    }, "image/jpeg", quality);
  });
}

async function heicToJpeg(file: File): Promise<File> {
  try {
    const { default: heic2any } = await import("heic2any");
    const converted = await heic2any({ blob: file, toType: "image/jpeg", quality: 0.88 });
    const blob = Array.isArray(converted) ? converted[0] : converted;
    return new File([blob], file.name.replace(/\.hei[cf]$/i, ".jpg"), { type: "image/jpeg" });
  } catch {
    throw new Error("Nous n'avons pas pu lire cette photo iPhone. Réessayez en JPEG.");
  }
}

async function bitmapFromFile(file: File): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file);
  } catch {
    throw new Error(
      isHeicFile(file)
        ? "Nous n'avons pas pu lire cette photo iPhone. Réessayez en JPEG."
        : "Nous n'avons pas pu lire cette image. Réessayez en JPEG ou PNG.",
    );
  }
}

/** HEIC → JPEG, puis canvas 2000 px max. Rien n'est envoyé ici. */
export async function preparePhotoFile(file: File): Promise<File> {
  const heavy = photoTooHeavy(file.size);
  if (heavy) throw new Error(heavy);
  const ready = isHeicFile(file) ? await heicToJpeg(file) : file;
  const bitmap = await bitmapFromFile(ready);
  const scale = Math.min(1, PHOTO_MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("Nous n'avons pas pu compresser cette photo.");
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await canvasToJpeg(canvas);
  return new File([blob], ready.name.replace(/\.[^.]+$/, ".jpg"), {
    type: "image/jpeg",
  });
}

export async function fileFromDataUrl(dataUrl: string, name: string): Promise<File> {
  if (dataUrl.startsWith("data:")) {
    const comma = dataUrl.indexOf(",");
    const header = comma >= 0 ? dataUrl.slice(5, comma) : "image/jpeg;base64";
    const mime = header.split(";")[0] || "image/jpeg";
    const payload = comma >= 0 ? dataUrl.slice(comma + 1) : "";
    const binary = atob(payload);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new File([bytes], name, { type: mime });
  }
  const res = await fetch(dataUrl);
  if (!res.ok) throw new Error("Envoi de la photo impossible. Réessayez.");
  const blob = await res.blob();
  return new File([blob], name, { type: blob.type || "image/jpeg" });
}
