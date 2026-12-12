import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Order } from "../orders.ts";
import { writableDataDir } from "../storage.ts";
import { shotsDir } from "./images.ts";
import { allowPaidPipeline, PROVIDERS } from "./providers.ts";

export type ClipInfo = { index: number; file: string; durationS: number; requestedS: number; model: string; costUsd: number };
export type ClipResult = { ok: boolean; detail: string; costUsd: number; files: string[]; clips?: ClipInfo[] };

export const VIDEO_TIMEOUT_MS = 180_000;
export const VIDEO_JOB_TIMEOUT_MS = 600_000;
export const VIDEO_CONCURRENCY = 4;

/** Prix fal en USD par seconde en 720p (vérifiés le 12/12/2026) et bornes de durée. Surcharge : VIDEO_USD_PER_SECOND. */
export const VIDEO_SPECS: { match: RegExp; usdPerS720: number; minS: number; maxS: number; stringDuration: boolean }[] = [
  { match: /seedance-2\.5/, usdPerS720: 0.473, minS: 4, maxS: 30, stringDuration: true },
  { match: /seedance-2\.0/, usdPerS720: 0.3034, minS: 4, maxS: 15, stringDuration: true },
  { match: /happy-wan/, usdPerS720: 0.1, minS: 2, maxS: 45, stringDuration: false },
  { match: /kling/, usdPerS720: 0.157, minS: 3, maxS: 15, stringDuration: true },
];
const UNKNOWN_SPEC = { usdPerS720: 0.5, minS: 3, maxS: 15, stringDuration: true };

export function videoSpec(model: string) {
  return VIDEO_SPECS.find((s) => s.match.test(model)) ?? UNKNOWN_SPEC;
}

/** Coût réel d'un clip : durée facturée × tarif du modèle (et non un forfait par clip). */
export function videoCostUsd(model: string, seconds: number, env: NodeJS.ProcessEnv = process.env): number {
  const override = Number(env.VIDEO_USD_PER_SECOND);
  const rate = Number.isFinite(override) && override > 0 ? override : videoSpec(model).usdPerS720;
  return Math.round(rate * seconds * 10000) / 10000;
}

export function clipCount(seconds: number, clipSeconds = PROVIDERS.clipSeconds): number {
  return Math.max(1, Math.ceil(seconds / clipSeconds));
}

/** Durée demandée au modèle pour un plan : durée du plan + 0,5 s de marge, bornée par le modèle. L'assemblage coupe au plan. */
export function requestedClipSeconds(model: string, planSeconds: number): number {
  const spec = videoSpec(model);
  return Math.min(spec.maxS, Math.max(spec.minS, Math.round(planSeconds + 0.5)));
}

export function seedanceBody(params: { prompt: string; imageUrl?: string; duration?: number; resolution?: string }) {
  const body: Record<string, unknown> = {
    prompt: params.prompt,
    duration: String(params.duration ?? PROVIDERS.clipSeconds),
    resolution: params.resolution ?? PROVIDERS.resolution,
    aspect_ratio: "16:9",
    // La voix, la musique et l'ambiance sont posées au montage : pas de piste audio générée (ni facturée en plus).
    generate_audio: false,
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

const CLIP_SUFFIX =
  "Gentle, slow, cinematic camera and character motion. The character keeps exactly the same face, hair, glasses and outfit for the whole shot. Stable lighting. " +
  "The character does not speak: mouth closed or a soft smile. No morphing, no new characters, no text, no letters, no logo, no watermark.";

/** Prompt de clip : style 3D Pixar, pas d'aquarelle, mouvement doux, identité figée par l'image de départ. Pas de prénom ni de langue : ils ne servent à rien en vidéo et favorisent le texte à l'écran. */
export function clipPrompt(_order: Order, visual: string, seconds: number): string {
  return `Animated Christmas short film, 3D Pixar-style CGI animation, warm and polished, not watercolor, ${seconds} seconds. ${visual} ${CLIP_SUFFIX}`;
}

function bodyFor(model: string, params: { prompt: string; imageUrl?: string; duration: number; resolution: string }) {
  return /happy-wan/.test(model) || /kling/.test(model)
    ? happyWanBody({ prompt: params.prompt, imageUrl: params.imageUrl, duration: params.duration })
    : seedanceBody(params);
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

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** File d'attente fal : un clip prend 1 à 5 minutes, bien plus que le délai d'une requête synchrone. */
async function falQueue(params: {
  model: string;
  body: Record<string, unknown>;
  fetchImpl: typeof fetch;
  pollMs: number;
  timeoutMs: number;
}): Promise<Buffer> {
  const headers = { Authorization: `Key ${process.env.FAL_KEY}`, "Content-Type": "application/json" };
  const submit = await params.fetchImpl(`https://queue.fal.run/${params.model}`, {
    method: "POST",
    headers,
    body: JSON.stringify(params.body),
  });
  if (!submit.ok) throw new Error(`fal video ${submit.status} (${params.model})`);
  const job = (await submit.json()) as { status_url?: string; response_url?: string; request_id?: string };
  const base = `https://queue.fal.run/${params.model}/requests/${job.request_id}`;
  const statusUrl = job.status_url || `${base}/status`;
  const responseUrl = job.response_url || base;
  const started = Date.now();
  while (Date.now() - started < params.timeoutMs) {
    await sleep(params.pollMs);
    const st = await params.fetchImpl(statusUrl, { headers });
    if (!st.ok) throw new Error(`fal statut ${st.status} (${params.model})`);
    const status = ((await st.json()) as { status?: string }).status;
    if (status === "COMPLETED") {
      const out = await params.fetchImpl(responseUrl, { headers });
      if (!out.ok) throw new Error(`fal résultat ${out.status} (${params.model})`);
      const url = videoUrlFromJson(await out.json());
      if (!url) throw new Error(`fal n'a pas renvoyé de vidéo (${params.model})`);
      const clip = await params.fetchImpl(url, { method: "GET" });
      if (!clip.ok) throw new Error(`fal video download ${clip.status}`);
      return Buffer.from(await clip.arrayBuffer());
    }
    if (status === "FAILED" || status === "ERROR") throw new Error(`fal job échoué (${params.model})`);
  }
  throw new Error(`fal délai dépassé (${params.model})`);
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

/** Modèle d'un plan : héros (Seedance) pour les plans d'émotion et de jeu, base (moins cher) pour le reste. */
export function modelForPlan(planType: string | undefined): string {
  return planType && PROVIDERS.heroPlanTypes.includes(planType) ? PROVIDERS.videoModel : PROVIDERS.videoBaseModel;
}

/** Un plan = un clip, partant de l'image clé du plan (shot-N.jpg). Reprend là où il s'est arrêté (clip déjà présent = ignoré). */
export async function generateClips(
  order: Order,
  seconds: number,
  opts?: { fetchImpl?: typeof fetch; pollMs?: number; timeoutMs?: number },
): Promise<ClipResult> {
  const model = PROVIDERS.videoModel;
  const fallback = PROVIDERS.videoFallbackModel;
  const clipSec = PROVIDERS.clipSeconds;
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
  if (!chapters.length) return { ok: false, detail: "Pas de plans à filmer.", costUsd: 0, files: [] };

  const dir = path.join(writableDataDir(), "films", order.id, "clips");
  await mkdir(dir, { recursive: true });
  const fetchImpl = opts?.fetchImpl ?? fetch;
  const pollMs = opts?.pollMs ?? 5000;
  const timeoutMs = opts?.timeoutMs ?? VIDEO_JOB_TIMEOUT_MS;
  const budget = PROVIDERS.videoBudgetUsd;
  const resolution = PROVIDERS.resolution;
  const planDur = (i: number) => chapters[i].durationS ?? seconds / chapters.length;
  let spent = 0;
  let failure: string | undefined;
  const infos: (ClipInfo | undefined)[] = new Array(chapters.length).fill(undefined);

  async function renderOne(i: number): Promise<void> {
    const chapter = chapters[i];
    const dest = path.join(dir, `plan-${String(i + 1).padStart(2, "0")}.mp4`);
    const primary = modelForPlan(chapter.planType);
    const requestedS = requestedClipSeconds(primary, planDur(i));
    try {
      const existing = await stat(dest);
      if (existing.size > 10_000) {
        infos[i] = { index: i, file: dest, durationS: planDur(i), requestedS, model: "(déjà rendu)", costUsd: 0 };
        return;
      }
    } catch {
      /* pas encore rendu */
    }
    const imageUrl = await shotDataUri(order.id, i);
    if (!imageUrl) {
      failure = failure ?? `Plan ${i + 1} : image clé absente (shot-${i + 1}.jpg), pas de rendu texte seul`;
      return;
    }
    const prompt = clipPrompt(order, chapter.visual || "Snowy village, golden light.", requestedS);
    const attempts = [primary, primary, fallback];
    let lastError = "erreur clip";
    for (const useModel of attempts) {
      if (failure) return;
      const sec = requestedClipSeconds(useModel, planDur(i));
      const cost = videoCostUsd(useModel, sec);
      if (spent + cost > budget) {
        failure = `Plafond vidéo atteint (${budget} $) avant le plan ${i + 1}`;
        return;
      }
      spent += cost; // réservé avant l'appel pour que les plans en parallèle respectent le plafond
      try {
        const buf = await falQueue({
          model: useModel,
          body: bodyFor(useModel, { prompt, imageUrl, duration: sec, resolution }),
          fetchImpl,
          pollMs,
          timeoutMs,
        });
        await writeFile(dest, buf);
        infos[i] = { index: i, file: dest, durationS: planDur(i), requestedS: sec, model: useModel, costUsd: cost };
        return;
      } catch (error) {
        spent -= cost; // un job échoué n'est pas facturé
        lastError = error instanceof Error ? error.message : lastError;
        console.error(`[video] plan ${i + 1} ${useModel} : ${lastError}`);
      }
    }
    failure = failure ?? `Plan ${i + 1}/${chapters.length} : ${lastError}`;
  }

  const queue = chapters.map((_, i) => i);
  await Promise.all(
    Array.from({ length: Math.min(VIDEO_CONCURRENCY, queue.length) }, async () => {
      while (queue.length && !failure) {
        const i = queue.shift() as number;
        await renderOne(i);
      }
    }),
  );

  const done = infos.filter((x): x is ClipInfo => Boolean(x));
  const costUsd = Math.round(done.reduce((s, c) => s + c.costUsd, 0) * 10000) / 10000;
  await writeFile(path.join(dir, "clips.json"), JSON.stringify({ model, fallback, resolution, clips: done }, null, 2));
  if (failure || done.length !== chapters.length) {
    return { ok: false, detail: failure ?? "Clips incomplets", costUsd, files: done.map((c) => c.file), clips: done };
  }
  return {
    ok: true,
    detail: `${done.length} clips (${model} / base ${PROVIDERS.videoBaseModel}, repli ${fallback}) ${resolution}, ${costUsd.toFixed(2)} $`,
    costUsd,
    files: done.map((c) => c.file),
    clips: done,
  };
}
