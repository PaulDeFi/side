const HEIC_TYPE = /image\/hei(c|f)/i;
const HEIC_NAME = /\.hei[cf]$/i;

export function isHeicFile(file: { name: string; type: string }): boolean {
  return HEIC_TYPE.test(file.type) || HEIC_NAME.test(file.name);
}

export async function preparePhotoFile(file: File): Promise<File> {
  if (!isHeicFile(file)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88));
    if (!blob) return file;
    return new File([blob], file.name.replace(HEIC_NAME, ".jpg"), { type: "image/jpeg" });
  } catch {
    return file;
  }
}
