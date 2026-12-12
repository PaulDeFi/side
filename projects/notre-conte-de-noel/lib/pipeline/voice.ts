import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { MoodId } from "../funnel.ts";
import type { Order } from "../orders.ts";
import { writableDataDir } from "../storage.ts";
import { allowPaidPipeline } from "./providers.ts";

export const DEFAULT_ELEVENLABS_MODEL = "eleven_v3";
export const ELEVENLABS_LANGUAGE = "fr";

export type VoiceConfig = {
  model: string;
  voiceId: string | undefined;
  language: typeof ELEVENLABS_LANGUAGE;
  stability?: number;
  similarityBoost?: number;
  style?: number;
  speed?: number;
};

function envNumber(name: string, env: NodeJS.ProcessEnv): number | undefined {
  const raw = env[name];
  if (raw === undefined || raw === "") return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? n : undefined;
}

export function voiceConfig(env: NodeJS.ProcessEnv = process.env): VoiceConfig {
  return {
    model: env.ELEVENLABS_MODEL || DEFAULT_ELEVENLABS_MODEL,
    voiceId: env.ELEVENLABS_VOICE_ID?.trim() || undefined,
    language: ELEVENLABS_LANGUAGE,
    stability: envNumber("ELEVENLABS_STABILITY", env),
    similarityBoost: envNumber("ELEVENLABS_SIMILARITY", env) ?? envNumber("ELEVENLABS_SIMILARITY_BOOST", env),
    style: envNumber("ELEVENLABS_STYLE", env),
    speed: envNumber("ELEVENLABS_SPEED", env),
  };
}

export function usesV3AudioTags(model: string): boolean {
  return model.toLowerCase().includes("eleven_v3") || model.toLowerCase().includes("v3");
}

/** Balises audio eleven_v3. Ne change pas le fond factuel de la phrase. */
export function tagNarration(narration: string, slot: "hook" | "humour" | "peak" | "ending" | "other", mood?: MoodId | null): string {
  const text = narration.trim();
  if (!text) return text;
  if (slot === "humour") {
    return mood === "drole" ? `[laughs] ${text}` : `[mischievously] ${text}`;
  }
  if (slot === "peak") return `[sighs] ${text}`;
  if (slot === "ending") return `[warmly] ${text}`;
  if (slot === "hook") return `[warmly] ${text}`;
  return text;
}

function slotForChapter(heading: string, index: number, total: number): "hook" | "humour" | "peak" | "ending" | "other" {
  const h = heading.toLowerCase();
  if (index === 0 || /accroche|hook/.test(h)) return "hook";
  if (/rire|humour|drôle|drole/.test(h)) return "humour";
  if (/sommet|peak|dédicace|dedicace|fin|ending/.test(h) && index >= total - 1) {
    return /dédicace|dedicace|fin|ending/.test(h) ? "ending" : "peak";
  }
  if (/sommet|peak/.test(h)) return "peak";
  if (index === total - 1) return "ending";
  return "other";
}

export function narrationForTts(order: Order, cfg: VoiceConfig = voiceConfig()): string {
  const chapters = order.scenario?.chapters || [];
  const tagged = usesV3AudioTags(cfg.model);
  return chapters
    .map((chapter, index) => {
      const slot = slotForChapter(chapter.heading, index, chapters.length);
      return tagged ? tagNarration(chapter.narration, slot, order.draft.mood) : chapter.narration;
    })
    .filter(Boolean)
    .join("\n\n");
}

export function ttsRequestBody(text: string, cfg: VoiceConfig = voiceConfig()): Record<string, unknown> {
  const body: Record<string, unknown> = {
    text,
    model_id: cfg.model,
    language_code: cfg.language,
  };
  const settings: Record<string, number> = {};
  if (cfg.stability !== undefined) settings.stability = cfg.stability;
  if (cfg.similarityBoost !== undefined) settings.similarity_boost = cfg.similarityBoost;
  if (cfg.style !== undefined) settings.style = cfg.style;
  if (cfg.speed !== undefined) settings.speed = cfg.speed;
  if (Object.keys(settings).length) body.voice_settings = settings;
  return body;
}

export async function generateVoiceover(
  order: Order,
  opts?: { fetchImpl?: typeof fetch },
): Promise<{
  ok: boolean;
  detail: string;
  costUsd: number;
  file?: string;
}> {
  const cfg = voiceConfig();
  const text = narrationForTts(order, cfg);
  if (!allowPaidPipeline()) {
    return { ok: true, detail: `Mode mock : voix off non générée (${order.id}).`, costUsd: 0 };
  }
  if (!process.env.ELEVENLABS_API_KEY) {
    return {
      ok: true,
      detail: `Pas de ELEVENLABS_API_KEY : voix off non générée (narration du scénario de ${order.id}).`,
      costUsd: 0,
    };
  }
  if (!cfg.voiceId) {
    return {
      ok: true,
      detail: "Pas de ELEVENLABS_VOICE_ID : voix non générée (Paul choisit la voix une fois).",
      costUsd: 0,
    };
  }
  if (!text) {
    return { ok: true, detail: "Pas de narration à lire.", costUsd: 0 };
  }
  const fetchImpl = opts?.fetchImpl ?? fetch;
  const res = await fetchImpl(`https://api.elevenlabs.io/v1/text-to-speech/${cfg.voiceId}`, {
    method: "POST",
    headers: {
      "xi-api-key": process.env.ELEVENLABS_API_KEY,
      "Content-Type": "application/json",
      Accept: "audio/mpeg",
    },
    body: JSON.stringify(ttsRequestBody(text, cfg)),
  });
  if (!res.ok) return { ok: false, detail: `ElevenLabs ${res.status}`, costUsd: 0 };
  const dir = path.join(writableDataDir(), "films", order.id);
  await mkdir(dir, { recursive: true });
  const file = path.join(dir, "voice.mp3");
  await writeFile(file, Buffer.from(await res.arrayBuffer()));
  return { ok: true, detail: `Voix ElevenLabs ${cfg.model} (${cfg.language})`, costUsd: 0.15, file };
}
