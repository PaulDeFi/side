import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const FILE = path.join(process.cwd(), ".data", "preview-hits.json");

type Hits = Record<string, { n: number; day: string }>;

async function load(): Promise<Hits> {
  try {
    return JSON.parse(await readFile(FILE, "utf8")) as Hits;
  } catch {
    return {};
  }
}

export function previewHitMax(): number {
  return Number(process.env.PREVIEW_MAX_PER_IP || 50);
}

/** Générations d'affiche IA payantes, ~3 par IP et par jour. */
export function aiPosterMax(): number {
  return Number(process.env.PREVIEW_AI_MAX_PER_IP || 3);
}

async function allowHit(key: string, max: number): Promise<boolean> {
  const day = new Date().toISOString().slice(0, 10);
  if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const { getSupabase } = await import("./supabase.ts");
    const sb = getSupabase();
    const { data } = await sb.from("preview_hits").select("n, day").eq("ip", key).maybeSingle();
    if (!data || data.day !== day) {
      await sb.from("preview_hits").upsert({ ip: key, n: 1, day });
      return true;
    }
    if (data.n >= max) return false;
    await sb.from("preview_hits").update({ n: data.n + 1 }).eq("ip", key);
    return true;
  }
  const hits = await load();
  const prev = hits[key];
  if (!prev || prev.day !== day) hits[key] = { n: 1, day };
  else if (prev.n >= max) return false;
  else prev.n += 1;
  await mkdir(path.dirname(FILE), { recursive: true });
  await writeFile(FILE, JSON.stringify(hits));
  return true;
}

export async function allowPreviewHit(ip: string): Promise<boolean> {
  return allowHit(ip, previewHitMax());
}

export async function allowAiPosterHit(ip: string): Promise<boolean> {
  return allowHit(`ai:${ip}`, aiPosterMax());
}

export async function verifyTurnstile(token: string | undefined, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return process.env.NODE_ENV !== "production";
  if (!token) return false;
  const body = new URLSearchParams({ secret, response: token, remoteip: ip });
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body,
  });
  const json = (await res.json()) as { success?: boolean };
  return Boolean(json.success);
}
