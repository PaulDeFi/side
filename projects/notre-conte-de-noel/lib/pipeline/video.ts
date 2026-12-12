import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Order } from "../orders.ts";
import { writableDataDir } from "../storage.ts";
import { shotsDir } from "./images.ts";
import { allowPaidPipeline, PROVIDERS } from "./providers.ts";

export type ClipResult = { ok: boolean; detail: string; costUsd: number; files: string[] };

export const VIDEO_TIMEOUT_MS = 180_000;

export function clipCount(seconds: number, clipSeconds = PROVIDERS.clipSeconds): number {
  return Math.max(1, Math.ceil(seconds / clipSeconds));
}

export function seedanceBody(params: { prompt: string; imageUrl?: string; duration?: number; resolution?: string }) {
  const body: Record<string, unknown> = {
    prompt: params.prompt,
    duration: String(params.duration ?? PROVIDERS.clipSeconds),
    resolution: params.resolution ?? PROVIDERS.resolution,
    aspect_ratio: "16:9",
  };
  if (params.imageUrl) body.image_url = params.imageUrl;
  return body;
}

export function happyWanBody(params: { prompt: string; imageUrl?: string; duration?: number }) {
  const body: Record<string, unknown> = {
    prompt: params.prompt,
    duration: params.duration ?? PROVIDERS.clipSeconds,
  };
  if (params.imageUrl) body.image_url = params.imageUrl;
  return body;
}

export function clipPrompt(order: Order, visual: string, seconds: number): string {
  const who = order.draft.recipientFirstName || "les personnages";
  return `Conte de Noël animé, animation 3D style Pixar, CGI chaleureux, pas d'aquarelle, ${seconds} secondes, français, prénoms : ${who}. ${visual}`;
}

function videoUrlFromJson(json: unknown): string | undefined {
  const root = json as {
    video?: { url?: string };
    videos?: { url?: string }[];
    output?: { url?: string };
    data?: { video?: { url?: string } };
  };
  return root.video?.url || root.videos?.[0]?.url || root.output?.url || root.data?.video?.url;
}

async function falI2V(params: {
  model: string;
  body: Record<string, unknown>;
  fetchImpl: typeof fetch;
}): Promise<Buffer> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), VIDEO_TIMEOUT_MS);
  try {
    const res = await params.fetchImpl(`https://fal.run/${params.model}`, {
      method: "POST",
      headers: {
        Authorization: `Key ${process.env.FAL_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(params.body),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`fal video ${res.status} (${params.model})`);
    const json = await res.json();
    const url = videoUrlFromJson(json);
    if (!url) throw new Error(`fal n'a pas renvoyé de vidéo (${params.model})`);
    const clip = await params.fetchImpl(url, { method: "GET", signal: ctrl.signal });
    if (!clip.ok) throw new Error(`fal video download ${clip.status}`);
    return Buffer.from(await clip.arrayBuffer());
  } finally {
    clearTimeout(timer);
  }
}

async function shotDataUri(orderId: string, chapterIndex: number): Promise<string | undefined> {
  const file = path.join(shotsDir(orderId), `shot-${chapterIndex + 1}.jpg`);
  try {
    const buf = await readFile(file);
    return `data:image/jpeg;base64,${buf.toString("base64")}`;
  } catch {
    return undefined;
  }
}

export async function generateClips(
  order: Order,
  seconds: number,
  opts?: { fetchImpl?: typeof fetch },
): Promise<ClipResult> {
  const model = PROVIDERS.videoModel;
  const fallback = PROVIDERS.videoFallbackModel;
  const clipSec = PROVIDERS.clipSeconds;
  const count = clipCount(seconds, clipSec);
  const chapters = order.scenario?.chapters || [];

  if (!allowPaidPipeline() || !process.env.FAL_KEY) {
    const why = allowPaidPipeline() ? "Pas de FAL_KEY" : "Mode mock";
    return {
      ok: true,
      detail: `${why} : clips ${seconds}s non rendus (${PROVIDERS.video} / ${model}, repli ${fallback}, ${clipSec}s ${PROVIDERS.resolution}). Commande ${order.id}.`,
      costUsd: 0,
      files: [],
    };
  }

  const dir = path.join(writableDataDir(), "films", order.id, "clips");
  await mkdir(dir, { recursive: true });
  const files: string[] = [];
  const fetchImpl = opts?.fetchImpl ?? fetch;
  let costUsd = 0;

  for (let i = 0; i < count; i++) {
    const chapter = chapters[i % Math.max(1, chapters.length)];
    const visual = chapter?.visual || "Neige, lumière dorée, personnages de conte.";
    const prompt = clipPrompt(order, visual, clipSec);
    const imageUrl = await shotDataUri(order.id, chapters.length ? i % chapters.length : 0);
    const dest = path.join(dir, `clip-${i + 1}.mp4`);
    try {
      let buf: Buffer;
      try {
        buf = await falI2V({
          model,
          body: seedanceBody({ prompt, imageUrl, duration: clipSec, resolution: PROVIDERS.resolution }),
          fetchImpl,
        });
      } catch (error) {
        console.error("[video] Seedance a échoué, repli happy-wan", error);
        buf = await falI2V({
          model: fallback,
          body: happyWanBody({ prompt, imageUrl, duration: clipSec }),
          fetchImpl,
        });
      }
      await writeFile(dest, buf);
      files.push(dest);
      costUsd += 0.12;
    } catch (error) {
      const detail = error instanceof Error ? error.message : "erreur clip";
      return { ok: false, detail: `Clip ${i + 1}/${count} : ${detail}`, costUsd, files };
    }
  }

  return {
    ok: true,
    detail: `${files.length} clips ${model} ${PROVIDERS.resolution} ${clipSec}s (repli ${fallback})`,
    costUsd,
    files,
  };
}
