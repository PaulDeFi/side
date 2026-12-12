import { unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { PHOTO_RETENTION } from "./brand.ts";
import { ensureDataDir, supabaseConfigured, warnIfNoSupabase } from "./storage.ts";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/heic", "image/heif"]);
const HEIC = new Set(["image/heic", "image/heif"]);
const MAX_BYTES = 25_000_000;
export const PHOTO_BUCKET = "photos";

async function localPhotoDir(): Promise<string> {
  return ensureDataDir("photos");
}

export function assertImageFile(type: string, size: number, filename = ""): string | null {
  const heicName = /\.hei[cf]$/i.test(filename);
  if (!ALLOWED.has(type) && !heicName) return "Format accepté : JPEG, PNG, WebP, GIF ou HEIC.";
  if (size > MAX_BYTES) return "Photo trop lourde (25 Mo maximum).";
  return null;
}

export async function normalizePhotoBuffer(
  buffer: Buffer,
  contentType: string,
  filename: string,
): Promise<{ buffer: Buffer; contentType: string }> {
  const heic = HEIC.has(contentType) || /\.hei[cf]$/i.test(filename);
  if (!heic) return { buffer, contentType: contentType || "image/jpeg" };
  try {
    const sharp = (await import("sharp")).default;
    const jpeg = await sharp(buffer).rotate().jpeg({ quality: 88 }).toBuffer();
    return { buffer: jpeg, contentType: "image/jpeg" };
  } catch (error) {
    console.error("[photos] HEIC", error);
    throw new Error("Nous n'avons pas pu lire cette photo iPhone. Réessayez en JPEG.");
  }
}

function storageKey(originalName: string): string {
  const ext = path.extname(originalName).toLowerCase() || ".jpg";
  const safe = [".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext) ? ext : ".jpg";
  return `${new Date().toISOString().slice(0, 10)}/${randomUUID()}${safe}`;
}

export async function storePhoto(params: {
  buffer: Buffer;
  contentType: string;
  filename: string;
}): Promise<{ path: string; backend: "supabase" | "local" }> {
  const normalized = await normalizePhotoBuffer(params.buffer, params.contentType, params.filename);
  params = { ...params, buffer: normalized.buffer, contentType: normalized.contentType, filename: params.filename.replace(/\.hei[cf]$/i, ".jpg") };
  const key = storageKey(params.filename);
  if (supabaseConfigured()) {
    const { getSupabase } = await import("./supabase.ts");
    const sb = getSupabase();
    const { error } = await sb.storage.from(PHOTO_BUCKET).upload(key, params.buffer, {
      contentType: params.contentType,
      upsert: false,
    });
    if (error) throw new Error("Envoi de la photo impossible. Réessayez.");
    return { path: key, backend: "supabase" };
  }
  warnIfNoSupabase("photos.upload");
  try {
    const dir = await localPhotoDir();
    const full = path.join(dir, key);
    const { mkdir } = await import("node:fs/promises");
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, params.buffer);
    return { path: key, backend: "local" };
  } catch (error) {
    console.error("[photos] fallback local", error);
    throw new Error("Envoi de la photo impossible. Réessayez.");
  }
}

export async function readPhoto(storagePath: string): Promise<Buffer | null> {
  if (!storagePath || storagePath.includes("..") || storagePath.startsWith("/")) return null;
  if (supabaseConfigured()) {
    const { getSupabase } = await import("./supabase.ts");
    const sb = getSupabase();
    const { data, error } = await sb.storage.from(PHOTO_BUCKET).download(storagePath);
    if (error || !data) return null;
    return Buffer.from(await data.arrayBuffer());
  }
  try {
    const { readFile } = await import("node:fs/promises");
    return await readFile(path.join(await localPhotoDir(), storagePath));
  } catch {
    return null;
  }
}

export async function deletePhoto(storagePath: string): Promise<void> {
  if (!storagePath) return;
  if (supabaseConfigured()) {
    const { getSupabase } = await import("./supabase.ts");
    const sb = getSupabase();
    await sb.storage.from(PHOTO_BUCKET).remove([storagePath]);
    return;
  }
  try {
    await unlink(path.join(await localPhotoDir(), storagePath));
  } catch {
    // déjà absent
  }
}

export const PREVIEW_PHOTO_DAYS = PHOTO_RETENTION.previewDays;
export const PHOTO_RETENTION_DAYS = PHOTO_RETENTION.daysAfterDelivery;

function photoExpired(
  order: { photosDeleteAfter: string; deliveredAt?: string },
  now: string,
): boolean {
  return Date.parse(order.photosDeleteAfter) <= Date.parse(now);
}

export async function listPhotoKeys(): Promise<{ path: string; createdAt: string }[]> {
  if (supabaseConfigured()) {
    const { getSupabase } = await import("./supabase.ts");
    const sb = getSupabase();
    const out: { path: string; createdAt: string }[] = [];
    const { data: roots, error } = await sb.storage.from(PHOTO_BUCKET).list("", { limit: 1000 });
    if (error || !roots) return out;
    for (const entry of roots) {
      if (!entry.name) continue;
      if (entry.metadata) {
        out.push({ path: entry.name, createdAt: entry.created_at || new Date().toISOString() });
        continue;
      }
      const { data: files } = await sb.storage.from(PHOTO_BUCKET).list(entry.name, { limit: 1000 });
      for (const file of files || []) {
        if (!file.name) continue;
        out.push({
          path: `${entry.name}/${file.name}`,
          createdAt: file.created_at || `${entry.name}T00:00:00.000Z`,
        });
      }
    }
    return out;
  }
  const { readdir, stat } = await import("node:fs/promises");
  const root = await localPhotoDir();
  const out: { path: string; createdAt: string }[] = [];
  async function walk(rel: string): Promise<void> {
    const dir = rel ? path.join(root, rel) : root;
    let entries: string[] = [];
    try {
      entries = await readdir(dir);
    } catch {
      return;
    }
    for (const name of entries) {
      const next = rel ? `${rel}/${name}` : name;
      const full = path.join(root, next);
      const info = await stat(full);
      if (info.isDirectory()) await walk(next);
      else out.push({ path: next, createdAt: info.mtime.toISOString() });
    }
  }
  await walk("");
  return out;
}

export async function purgeExpiredPhotos(
  orders: { photoPath?: string; photosDeleteAfter: string; deliveredAt?: string }[],
  now = new Date().toISOString(),
): Promise<string[]> {
  const removed: string[] = [];
  for (const order of orders) {
    if (!order.photoPath) continue;
    if (!photoExpired(order, now)) continue;
    await deletePhoto(order.photoPath);
    removed.push(order.photoPath);
  }
  return removed;
}

/** Photos d'aperçu sans commande, ou fichiers orphelins, au-delà de 7 jours. */
export async function purgePreviewPhotos(
  orders: { photoPath?: string; photosDeleteAfter: string; deliveredAt?: string }[],
  now = new Date().toISOString(),
  listed?: { path: string; createdAt: string }[],
): Promise<string[]> {
  const removed = await purgeExpiredPhotos(orders, now);
  const referenced = new Set(orders.map((order) => order.photoPath).filter(Boolean) as string[]);
  const files = listed ?? (await listPhotoKeys());
  const horizon = Date.parse(now) - PREVIEW_PHOTO_DAYS * 24 * 60 * 60 * 1000;
  for (const file of files) {
    if (referenced.has(file.path)) continue;
    if (Date.parse(file.createdAt) > horizon) continue;
    await deletePhoto(file.path);
    removed.push(file.path);
  }
  return removed;
}
