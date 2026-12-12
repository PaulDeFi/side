import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { MoodId } from "../funnel.ts";
import type { Order } from "../orders.ts";
import { writableDataDir } from "../storage.ts";
import { elevenLabsUsdPer1k } from "./costs.ts";
import { allowPaidPipeline } from "./providers.ts";

export const DEFAULT_ELEVENLABS_MODEL = "eleven_v3";
/** Tristan Grech – Storyteller. Surcharge : ELEVENLABS_VOICE_ID. */
export const DEFAULT_ELEVENLABS_VOICE_ID = "hv6gVog5LgtIUX88Nmq8";
/** v3 : 0 = Creative. Surcharge : ELEVENLABS_STABILITY. */
export const DEFAULT_ELEVENLABS_STABILITY = 0;
/** Surcharge : ELEVENLABS_SIMILARITY. */
export const DEFAULT_ELEVENLABS_SIMILARITY = 0.75;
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
    voiceId: env.ELEVENLABS_VOICE_ID?.trim() || DEFAULT_ELEVENLABS_VOICE_ID,
    language: ELEVENLABS_LANGUAGE,
    stability: envNumber("ELEVENLABS_STABILITY", env) ?? DEFAULT_ELEVENLABS_STABILITY,
    similarityBoost:
      envNumber("ELEVENLABS_SIMILARITY", env) ?? envNumber("ELEVENLABS_SIMILARITY_BOOST", env) ?? DEFAULT_ELEVENLABS_SIMILARITY,
    style: envNumber("ELEVENLABS_STYLE", env),
    speed: envNumber("ELEVENLABS_SPEED", env),
  };
}

/** Réglages par type de plan. stability bas = plus expressif. Valeurs de départ, à valider à l'écoute. */
export const PLAN_VOICE: Record<string, { stability: number; similarity: number; style: number; speed: number; tag: string }> = {
  hook: { stability: 0.35, similarity: 0.75, style: 0.35, speed: 1.0, tag: "[softly, with a smile]" },
  wonder: { stability: 0.4, similarity: 0.75, style: 0.3, speed: 0.97, tag: "[whispers, in awe]" },
  action: { stability: 0.3, similarity: 0.75, style: 0.45, speed: 1.03, tag: "[excited]" },
  humour: { stability: 0.3, similarity: 0.75, style: 0.45, speed: 1.02, tag: "[playful]" },
  dialogue: { stability: 0.3, similarity: 0.8, style: 0.5, speed: 1.02, tag: "[in character, expressive]" },
  tender: { stability: 0.45, similarity: 0.75, style: 0.3, speed: 0.95, tag: "[tenderly]" },
  climax: { stability: 0.35, similarity: 0.75, style: 0.4, speed: 1.0, tag: "[building, full of wonder]" },
  outro: { stability: 0.5, similarity: 0.75, style: 0.25, speed: 0.93, tag: "[softly, warm, slow]" },
};

const SLOT_PLAN: Record<VoiceSlot, string> = {
  hook: "hook",
  names: "wonder",
  personal: "tender",
  humour: "humour",
  peak: "climax",
  ending: "outro",
  other: "wonder",
};

const SLOT_ENV: Record<VoiceSlot, string> = {
  hook: "HOOK",
  names: "NAMES",
  personal: "PERSONAL",
  humour: "HUMOUR",
  peak: "PEAK",
  ending: "ENDING",
  other: "OTHER",
};

/**
 * Réglages d'un plan : variable par plan (ELEVENLABS_STABILITY_HOOK…) > variable globale (ELEVENLABS_STABILITY…)
 * > valeur de départ du type de plan (PLAN_VOICE). Sans la dernière, l'API utilisait ses réglages par défaut pour tous les plans.
 */
export function shotVoiceSettings(slot: VoiceSlot, env: NodeJS.ProcessEnv = process.env, planType?: string): VoiceConfig {
  const base = voiceConfig(env);
  const tag = SLOT_ENV[slot];
  const preset = PLAN_VOICE[planType && PLAN_VOICE[planType] ? planType : SLOT_PLAN[slot]];
  return {
    ...base,
    slot,
    stability: envNumber("ELEVENLABS_STABILITY_" + tag, env) ?? base.stability ?? preset.stability,
    similarityBoost:
      envNumber("ELEVENLABS_SIMILARITY_" + tag, env) ??
      envNumber("ELEVENLABS_SIMILARITY_BOOST_" + tag, env) ??
      base.similarityBoost ??
      preset.similarity,
    style: envNumber("ELEVENLABS_STYLE_" + tag, env) ?? base.style ?? preset.style,
    speed: envNumber("ELEVENLABS_SPEED_" + tag, env) ?? base.speed ?? preset.speed,
  };
}

/** eleven_v3 n'accepte que trois crans de stabilité : 0 (Creative), 0,5 (Natural), 1 (Robust). */
export function snapV3Stability(value: number): number {
  if (value < 0.25) return 0;
  if (value < 0.75) return 0.5;
  return 1;
}

export function usesV3AudioTags(model: string): boolean {
  return model.toLowerCase().includes("eleven_v3") || model.toLowerCase().includes("v3");
}

export function tagNarration(narration: string, slot: VoiceSlot, mood?: MoodId | null): string {
  const text = narration.trim();
  if (!text) return text;
  if (slot === "humour") {
    return mood === "drole" ? "[laughs] " + text : "[mischievously] " + text;
  }
  if (slot === "peak") return "[excited] " + text;
  if (slot === "ending" || slot === "hook") return "[warmly] " + text;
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

const BEAT_SLOT: Record<string, VoiceSlot> = {
  hook: "hook",
  world: "other",
  trigger: "personal",
  stake: "personal",
  obstacle: "other",
  humour: "humour",
  peak: "peak",
  emotion: "personal",
  ending: "ending",
  dedication: "ending",
};

/** Remplace chaque prénom par sa graphie phonétique (mots entiers). */
export function applyPhoneticAliases(text: string, aliases: Record<string, string> = {}): string {
  let out = text;
  for (const [name, say] of Object.entries(aliases)) {
    if (!name || !say || name === say) continue;
    const escaped = name.replace(/[.*+?^$\{}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp("(?<![\\p{L}])" + escaped + "(?![\\p{L}])", "gu"), say);
  }
  return out;
}

/** Garde une balise de jeu courte et inoffensive ; sinon retombe sur le tag du type de plan. */
export function safeVoiceTag(tag: string | undefined, fallback: string): string {
  const t = (tag || "").trim();
  return /^\[[a-z ,'-]{2,40}\]$/i.test(t) ? t : fallback;
}

export type ShotTts = {
  index: number;
  slot: VoiceSlot;
  planType: string;
  /** Texte envoyé au TTS : balise de jeu + alias phonétiques. */
  text: string;
  /** Texte du scénario sans balise ni alias (contexte précédent/suivant, vérification ASR). */
  plain: string;
  durationS?: number;
  previous_text?: string;
  next_text?: string;
  settings: VoiceConfig;
};

export function shotTtsPlan(order: Order, base: VoiceConfig = voiceConfig()): ShotTts[] {
  const chapters = order.scenario?.chapters || [];
  const aliases = order.scenario?.phoneticAliases || {};
  const tagged = usesV3AudioTags(base.model);
  const items = chapters.map((chapter, index) => {
    const slot = (chapter.slot && BEAT_SLOT[chapter.slot]) || slotForChapter(chapter.heading, index, chapters.length);
    const planType = chapter.planType && PLAN_VOICE[chapter.planType] ? chapter.planType : SLOT_PLAN[slot];
    const plain = chapter.narration.trim();
    const spoken = applyPhoneticAliases(plain, aliases);
    const hasInlineTag = /\[[^\]]+\]/.test(plain);
    const explicitTag = chapter.voiceTag || chapter.planType ? safeVoiceTag(chapter.voiceTag, PLAN_VOICE[planType].tag) : undefined;
    const text = !plain
      ? ""
      : tagged
        ? hasInlineTag
          ? spoken
          : explicitTag
            ? explicitTag + " " + spoken
            : tagNarration(spoken, slot, order.draft.mood)
        : spoken;
    return { index, slot, planType, plain, text, durationS: chapter.durationS };
  });
  return items
    .filter((item) => item.text)
    .map((item, k, spoken) => ({
      ...item,
      previous_text: spoken[k - 1]?.plain || undefined,
      next_text: spoken[k + 1]?.plain || undefined,
      settings: shotVoiceSettings(item.slot, process.env, item.planType),
    }));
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

/** Corps de requête d'un plan : crans de stabilité v3, pas de speed en v3, graine fixe par commande. */
export function shotRequestBody(shot: ShotTts, ctx: { withContext: boolean; seed?: number }): Record<string, unknown> {
  const cfg = shot.settings;
  const v3 = usesV3AudioTags(cfg.model);
  const body = ttsRequestBody(shot.text, cfg, ctx.withContext ? { previous_text: shot.previous_text, next_text: shot.next_text } : undefined);
  const settings = (body.voice_settings ?? {}) as Record<string, number | boolean>;
  if (v3) {
    if (settings.stability !== undefined) settings.stability = snapV3Stability(Number(settings.stability));
    delete settings.speed;
  } else {
    settings.use_speaker_boost = true;
  }
  body.voice_settings = settings;
  body.apply_text_normalization = "auto";
  if (ctx.seed !== undefined) body.seed = ctx.seed;
  return body;
}

export function orderSeed(orderId: string): number {
  return [...orderId].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % 4294967295;
}

export type GeneratedVoiceLine = { index: number; file: string; plain: string; planType: string; durationS?: number };

export async function generateVoiceover(
  order: Order,
  opts?: { fetchImpl?: typeof fetch },
): Promise<{
  ok: boolean;
  detail: string;
  costUsd: number;
  /** Voix complète (concaténation brute des plans), pour l'écoute et les contrôles. */
  file?: string;
  files?: string[];
  /** Un fichier par plan parlé, avec l'index du plan : l'assemblage les place plan par plan. */
  lines?: GeneratedVoiceLine[];
  /** true quand aucune voix n'a été demandée (mock, clé ou voix absente) : un film réel ne doit pas passer le contrôle. */
  skipped?: boolean;
}> {
  const cfg = voiceConfig();
  const plan = shotTtsPlan(order, cfg);
  if (!allowPaidPipeline()) {
    return { ok: true, skipped: true, detail: "Mode mock : voix off non générée (" + order.id + ").", costUsd: 0 };
  }
  if (!process.env.ELEVENLABS_API_KEY) {
    return {
      ok: true,
      skipped: true,
      detail: "Pas de ELEVENLABS_API_KEY : voix off non générée (narration du scénario de " + order.id + ").",
      costUsd: 0,
    };
  }
  if (!cfg.voiceId) {
    return {
      ok: true,
      skipped: true,
      detail: "Pas de ELEVENLABS_VOICE_ID : voix non générée (Paul choisit la voix une fois).",
      costUsd: 0,
    };
  }
  if (!plan.length) {
    return { ok: true, skipped: true, detail: "Pas de narration à lire.", costUsd: 0 };
  }
  const fetchImpl = opts?.fetchImpl ?? fetch;
  const dir = path.join(writableDataDir(), "films", order.id, "voice");
  await mkdir(dir, { recursive: true });
  const seed = orderSeed(order.id);
  const usdPer1k = elevenLabsUsdPer1k();
  const url = "https://api.elevenlabs.io/v1/text-to-speech/" + cfg.voiceId + "?output_format=mp3_44100_128";
  const headers = {
    "xi-api-key": process.env.ELEVENLABS_API_KEY,
    "Content-Type": "application/json",
    Accept: "audio/mpeg",
  };
  const files: string[] = [];
  const lines: GeneratedVoiceLine[] = [];
  const buffers: Buffer[] = [];
  let chars = 0;
  for (const shot of plan) {
    let res = await fetchImpl(url, { method: "POST", headers, body: JSON.stringify(shotRequestBody(shot, { withContext: true, seed })) });
    if (res.status === 400 || res.status === 422) {
      // v3 refuse previous_text/next_text selon les comptes : une reprise sans contexte.
      res = await fetchImpl(url, { method: "POST", headers, body: JSON.stringify(shotRequestBody(shot, { withContext: false, seed })) });
    }
    chars += shot.text.length;
    const costUsd = (chars / 1000) * usdPer1k;
    if (!res.ok) return { ok: false, detail: "ElevenLabs shot " + (shot.index + 1) + " " + res.status, costUsd, files, lines };
    const buf = Buffer.from(await res.arrayBuffer());
    const dest = path.join(dir, "shot-" + (shot.index + 1) + ".mp3");
    await writeFile(dest, buf);
    files.push(dest);
    buffers.push(buf);
    lines.push({ index: shot.index, file: dest, plain: shot.plain, planType: shot.planType, durationS: shot.durationS });
  }
  // Les images MP3 se concatènent sans réencodage.
  const file = path.join(path.dirname(dir), "voice.mp3");
  await writeFile(file, Buffer.concat(buffers));
  await writeFile(path.join(dir, "lines.json"), JSON.stringify({ model: cfg.model, seed, lines }, null, 2));
  return {
    ok: true,
    detail:
      "Voix ElevenLabs " +
      cfg.model +
      " (" +
      cfg.language +
      "), " +
      files.length +
      " plans, " +
      chars +
      " caractères, " +
      ((chars / 1000) * usdPer1k).toFixed(2) +
      " $",
    costUsd: (chars / 1000) * usdPer1k,
    file,
    files,
    lines,
  };
}
