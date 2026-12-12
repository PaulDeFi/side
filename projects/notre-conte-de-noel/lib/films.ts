import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { supabaseConfigured, warnIfNoSupabase, writableDataDir } from "./storage.ts";
import type { Order } from "./orders.ts";

export const FILM_BUCKET = process.env.FILM_BUCKET || "films";
const SIGNED_SECONDS = 60 * 30;

export function isLocalFilmPath(stored: string | undefined): boolean {
  if (!stored) return false;
  return stored.startsWith("/") || stored.includes("ncdn-data") || stored.startsWith(".");
}

export function filmStorageKey(orderId: string, filename = "final.mp4"): string {
  return `${orderId}/${filename}`;
}

export function orderFilmDir(orderId: string): string {
  return path.join(writableDataDir(), "films", orderId);
}

function contentTypeFor(filename: string): string {
  if (filename.endsWith(".mp4")) return "video/mp4";
  if (filename.endsWith(".jpg") || filename.endsWith(".jpeg")) return "image/jpeg";
  if (filename.endsWith(".mp3")) return "audio/mpeg";
  if (filename.endsWith(".wav")) return "audio/wav";
  if (filename.endsWith(".json")) return "application/json";
  return "application/octet-stream";
}

async function posterJpeg(order: Order): Promise<Buffer | null> {
  if (!order.previewSvg) return null;
  try {
    const sharp = (await import("sharp")).default;
    return await sharp(Buffer.from(order.previewSvg)).jpeg({ quality: 82 }).toBuffer();
  } catch {
    return null;
  }
}

async function walkFiles(dir: string, prefix = ""): Promise<string[]> {
  let names: string[] = [];
  try {
    names = await readdir(dir);
  } catch {
    return [];
  }
  const out: string[] = [];
  for (const name of names) {
    const rel = prefix ? `${prefix}/${name}` : name;
    const full = path.join(dir, name);
    const info = await stat(full);
    if (info.isDirectory()) out.push(...(await walkFiles(full, rel)));
    else if (info.isFile()) out.push(rel);
  }
  return out;
}

async function uploadKey(key: string, body: Buffer, contentType: string): Promise<void> {
  const { getSupabase } = await import("./supabase.ts");
  const sb = getSupabase();
  const { error } = await sb.storage.from(FILM_BUCKET).upload(key, body, { contentType, upsert: true });
  if (error) throw new Error(`Envoi ${key} impossible (${error.message}).`);
}

async function downloadKey(key: string): Promise<Buffer | null> {
  const { getSupabase } = await import("./supabase.ts");
  const sb = getSupabase();
  const { data, error } = await sb.storage.from(FILM_BUCKET).download(key);
  if (error || !data) return null;
  return Buffer.from(await data.arrayBuffer());
}

async function listPrefix(orderId: string): Promise<string[]> {
  const { getSupabase } = await import("./supabase.ts");
  const sb = getSupabase();
  const keys: string[] = [];
  const prefixes = ["", "shots", "clips", "voice"];
  for (const sub of prefixes) {
    const dir = sub ? `${orderId}/${sub}` : orderId;
    const { data, error } = await sb.storage.from(FILM_BUCKET).list(dir, { limit: 1000 });
    if (error || !data) continue;
    for (const entry of data) {
      if (!entry.name || entry.name.endsWith("/")) continue;
      if (entry.id == null && !entry.metadata) continue;
      keys.push(sub ? `${orderId}/${sub}/${entry.name}` : `${orderId}/${entry.name}`);
    }
  }
  return keys;
}

export async function persistFilmDeliverable(
  order: Order,
  localMp4: string,
): Promise<{ filmPath: string; posterPath?: string; backend: "supabase" | "local" }> {
  if (!localMp4) return { filmPath: localMp4, backend: "local" };
  if (!supabaseConfigured()) {
    warnIfNoSupabase("films.upload");
    return { filmPath: localMp4, backend: "local" };
  }
  const mp4 = await readFile(localMp4);
  const filmKey = filmStorageKey(order.id, "final.mp4");
  await uploadKey(filmKey, mp4, "video/mp4");
  let posterPath: string | undefined;
  const poster = await posterJpeg(order);
  if (poster) {
    const posterKey = filmStorageKey(order.id, "poster.jpg");
    try {
      await uploadKey(posterKey, poster, "image/jpeg");
      posterPath = posterKey;
    } catch (error) {
      console.error("[films] upload poster", error);
    }
  }
  return { filmPath: filmKey, posterPath, backend: "supabase" };
}

/** Envoie tout l'arbre local (images clés, clips, voix, JSON, MP4) dans le bucket privé `films`. */
export async function persistOrderArtifacts(orderId: string): Promise<{ uploaded: string[]; backend: "supabase" | "local" }> {
  const dir = orderFilmDir(orderId);
  const files = await walkFiles(dir);
  if (!supabaseConfigured()) {
    warnIfNoSupabase("films.artifacts");
    return { uploaded: [], backend: "local" };
  }
  const uploaded: string[] = [];
  for (const rel of files) {
    const full = path.join(dir, rel);
    const body = await readFile(full);
    const key = filmStorageKey(orderId, rel);
    await uploadKey(key, body, contentTypeFor(rel));
    uploaded.push(key);
  }
  return { uploaded, backend: "supabase" };
}

/** Récupère images clés / clips / voix / film depuis le bucket vers le disque local (ffmpeg). */
export async function hydrateOrderArtifacts(orderId: string): Promise<{ downloaded: string[]; backend: "supabase" | "local" }> {
  if (!supabaseConfigured()) return { downloaded: [], backend: "local" };
  const keys = await listPrefix(orderId);
  const downloaded: string[] = [];
  const dir = orderFilmDir(orderId);
  for (const key of keys) {
    const rel = key.slice(orderId.length + 1);
    if (!rel || rel.includes("..")) continue;
    const buf = await downloadKey(key);
    if (!buf) continue;
    const dest = path.join(dir, rel);
    await mkdir(path.dirname(dest), { recursive: true });
    await writeFile(dest, buf);
    downloaded.push(rel);
  }
  return { downloaded, backend: "supabase" };
}

export async function signedFilmUrl(storagePath: string, expiresIn = SIGNED_SECONDS): Promise<string | null> {
  if (!storagePath || isLocalFilmPath(storagePath) || !supabaseConfigured()) return null;
  const { getSupabase } = await import("./supabase.ts");
  const sb = getSupabase();
  const { data, error } = await sb.storage.from(FILM_BUCKET).createSignedUrl(storagePath, expiresIn);
  if (error || !data?.signedUrl) {
    console.error("[films] signed url", error?.message);
    return null;
  }
  return data.signedUrl;
}

export function localFilmFile(orderId: string, filmPath?: string): string {
  if (filmPath && isLocalFilmPath(filmPath)) return filmPath;
  return path.join(orderFilmDir(orderId), "final.mp4");
}
