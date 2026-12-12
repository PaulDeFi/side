import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { MoodId } from "../funnel.ts";
import type { Order } from "../orders.ts";
import { writableDataDir } from "../storage.ts";
import { allowPaidPipeline } from "./providers.ts";

export const DEFAULT_ELEVENLABS_MODEL = "eleven_v3";
export const ELEVENLABS_LANGUAGE = "fr";

export type VoiceSlot = "hook" | "names" | "personal" | "humour" | "peak" | "ending" | "other";

export type VoiceConfig = {
  model: string;
  voiceId: string | undefined;
  language: typeof ELEVENLABS_LANGUAGE;
  stability?: number;
  similarityBoost?: number;
  style?: number;
  speed?: number;
  slot?: VoiceSlot;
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

const SLOT_ENV: Record<VoiceSlot, string> = {
  hook: "HOOK",
  names: "NAMES",
  personal: "PERSONAL",
  humour: "HUMOUR",
  peak: "PEAK",
  ending: "ENDING",
  other: "OTHER",
};

/** Réglages globaux, puis surcharge par plan : ELEVENLABS_STABILITY_HOOK, _SPEED_ENDING, etc. */
export function shotVoiceSettings(slot: VoiceSlot, env: NodeJS.ProcessEnv = process.env): VoiceConfig {
  const base = voiceConfig(env);
  const tag = SLOT_ENV[slot];
  return {
    ...base,
    slot,
    stability: envNumber(`ELEVENLABS_STABILITY_${tag}`, env) ?? base.stability,
    similarityBoost:
      envNumber(`ELEVENLABS_SIMILARITY_${tag}`, env) ??
      envNumber(`ELEVENLABS_SIMILARITY_BOOST_${tag}`, env) ??
      base.similarityBoost,
    style: envNumber(`ELEVENLABS_STYLE_${tag}`, env) ?? base.style,
    speed: envNumber(`ELEVENLABS_SPEED_${tag}`, env) ?? base.speed,
  };
}

export function usesV3AudioTags(model: string): boolean {
  return model.toLowerCase().includes("eleven_v3") || model.toLowerCase().includes("v3");
}

export function tagNarration(
  narration: string,
  slot: VoiceSlot,
  mood?: MoodId | null,
): string {
  const text = narration.trim();
  if (!text) return text;
  if (slot === "humour") {
    return mood === "drole" ? `[laughs] ${text}` : `[mischievously] ${text}`;
  }
  if (slot === "peak") return `[sighs] ${text}`;
  if (slot === "ending" || slot === "hook") return `[warmly] ${text}`;
  return text;
}

export function slotForChapter(heading: string, index: number, total: number): VoiceSlot {
  const h = heading.toLowerCase();
  if (index === 0 || /accroche|hook/.test(h)) return "hook";
  if (/noms|names|générique|generique/.test(h)) return "names";
  if (/rire|humour|drôle|drole/.test(h)) return "humour";
  if (/sommet|peak/.test(h)) return "peak";
  if (/dédicace|dedicace|fin|ending/.test(h) || index === total - 1) return "ending";
  if (/dit|souvenir|lieu|origine|personal/.test(h)) return "personal";
  return "other";
}

export type ShotTts = {
  index: number;
  slot: VoiceSlot;
  text: string;
  previous_text?: string;
  next_text?: string;
  settings: VoiceConfig;
};

export function shotTtsPlan(order: Order, base: VoiceConfig = voiceConfig()): ShotTts[] {
  const chapters = order.scenario?.chapters || [];
  const tagged = usesV3AudioTags(base.model);
  const texts = chapters.map((chapter, index) => {
    const slot = slotForChapter(chapter.heading, index, chapters.length);
    const raw = tagged ? tagNarration(chapter.narration, slot, order.draft.mood) : chapter.narration;
    return { slot, text: raw.trim() };
  });
  return texts
    .map((item, index) => ({
      index,
      slot: item.slot,
      text: item.text,
      previous_text: texts[index - 1]?.text || undefined,
      next_text: texts[index + 1]?.text || undefined,
      settings: shotVoiceSettings(item.slot),
    }))
    .filter((item) => item.text);
}

export function narrationForTts(order: Order, cfg: VoiceConfig = voiceConfig()): string {
  return shotTtsPlan(order, cfg)
    .map((shot) => shot.text)
    .join("\n\n");
}

export function ttsRequestBody(
  text: string,
  cfg: VoiceConfig = voiceConfig(),
  extra?: { previous_text?: string; next_text?: string },
): Record<string, unknown> {
  const body: Record<string, unknown> = {
    text,
    model_id: cfg.model,
    language_code: cfg.language,
  };
  if (extra?.previous_text) body.previous_text = extra.previous_text;
  if (extra?.next_text) body.next_text = extra.next_text;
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
  files?: string[];
}> {
  const cfg = voiceConfig();
  const plan = shotTtsPlan(order, cfg);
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
  if (!plan.length) {
    return { ok: true, detail: "Pas de narration à lire.", costUsd: 0 };
  }
  const fetchImpl = opts?.fetchImpl ?? fetch;
  const dir = path.join(writableDataDir(), "films", order.id, "voice");
  await mkdir(dir, { recursive: true });
  const files: string[] = [];
  let costUsd = 0;
  for (const shot of plan) {
    const res = await fetchImpl(`https://api.elevenlabs.io/v1/text-to-speech/${cfg.voiceId}`, {
      method: "POST",
      headers: {
        "xi-api-key": process.env.ELEVENLABS_API_KEY,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify(
        ttsRequestBody(shot.text, shot.settings, {
          previous_text: shot.previous_text,
          next_text: shot.next_text,
        }),
      ),
    });
    if (!res.ok) return { ok: false, detail: `ElevenLabs shot ${shot.index + 1} ${res.status}`, costUsd, files };
    const dest = path.join(dir, `shot-${shot.index + 1}.mp3`);
    await writeFile(dest, Buffer.from(await res.arrayBuffer()));
    files.push(dest);
    costUsd += 0.04;
  }
  return {
    ok: true,
    detail: `Voix ElevenLabs ${cfg.model} (${cfg.language}), ${files.length} plans`,
    costUsd,
    file: files[0],
    files,
  };
}
