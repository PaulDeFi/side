import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { ensureDataDir, supabaseConfigured, warnIfNoSupabase } from "./storage.ts";

async function hitsFile(): Promise<string> {
  const dir = await ensureDataDir();
  return path.join(dir, "preview-hits.json");
}

type Hits = Record<string, { n: number; day: string }>;

async function load(): Promise<Hits> {
  try {
    return JSON.parse(await readFile(await hitsFile(), "utf8")) as Hits;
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
  if (supabaseConfigured()) {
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
  warnIfNoSupabase("preview_hits");
  const file = await hitsFile();
  await writeFile(file, JSON.stringify(hits));
  return true;
}

export async function allowPreviewHit(ip: string): Promise<boolean> {
  return allowHit(ip, previewHitMax());
}

export async function allowAiPosterHit(ip: string): Promise<boolean> {
  return allowHit(`ai:${ip}`, aiPosterMax());
}

export function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "0.0.0.0"
  );
}

export async function allowLoginHit(ip: string): Promise<boolean> {
  return allowHit(`login:${ip}`, Number(process.env.ADMIN_LOGIN_MAX_PER_IP || 8));
}

export async function allowContactHit(ip: string): Promise<boolean> {
  return allowHit(`contact:${ip}`, Number(process.env.CONTACT_MAX_PER_IP || 6));
}

export async function allowUploadHit(ip: string): Promise<boolean> {
  return allowHit(`upload:${ip}`, Number(process.env.UPLOAD_MAX_PER_IP || 40));
}

export const RATE_LIMITED = "Trop de tentatives. Réessayez plus tard.";

let warnedTurnstile = false;

/** Les deux clés sont requises pour activer le widget. Une seule ne suffit pas. */
export function turnstileEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.TURNSTILE_SECRET_KEY && env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
}

export async function verifyTurnstile(
  token: string | undefined,
  ip: string,
  env: NodeJS.ProcessEnv = process.env,
): Promise<boolean> {
  if (!turnstileEnabled(env)) {
    if (!warnedTurnstile) {
      warnedTurnstile = true;
      console.warn(
        "[ncdn] Turnstile désactivé : NEXT_PUBLIC_TURNSTILE_SITE_KEY ou TURNSTILE_SECRET_KEY manquante. Rate-limit IP seul.",
      );
    }
    return true;
  }
  if (!token) return false;
  const secret = env.TURNSTILE_SECRET_KEY as string;
  const body = new URLSearchParams({ secret, response: token, remoteip: ip });
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body,
  });
  const json = (await res.json()) as { success?: boolean };
  return Boolean(json.success);
}

export function resetTurnstileWarning(): void {
  warnedTurnstile = false;
}
