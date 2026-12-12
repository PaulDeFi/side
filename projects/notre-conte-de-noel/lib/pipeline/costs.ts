import { POSTER_COST_USD } from "../poster-providers.ts";

/** ElevenLabs Creator ~ $0.22 / 1k caractères (v3, vérifié 12/12/2026). Surcharge : ELEVENLABS_USD_PER_1K_CHARS. */
export const ELEVENLABS_USD_PER_1K_DEFAULT = 0.22;
/** Tarifs fal 720p, alignés sur VIDEO_SPECS (video.ts), vérifiés 12/12/2026. */
export const SEEDANCE_20_USD_PER_S = 0.3034;
export const HAPPY_WAN_USD_PER_S = 0.1;

export function elevenLabsUsdPer1k(env: NodeJS.ProcessEnv = process.env): number {
  const n = Number(env.ELEVENLABS_USD_PER_1K_CHARS);
  return Number.isFinite(n) && n > 0 ? n : ELEVENLABS_USD_PER_1K_DEFAULT;
}

export function imageUsdPerShot(env: NodeJS.ProcessEnv = process.env): number {
  const n = Number(env.IMAGE_USD_PER_SHOT);
  return Number.isFinite(n) && n > 0 ? n : POSTER_COST_USD;
}

function billedSeconds(planSeconds: number, minS: number, maxS: number): number {
  return Math.min(maxS, Math.max(minS, Math.round(planSeconds + 0.5)));
}

export type FilmCostEstimate = {
  plans: number;
  heroPlans: number;
  billedHeroS: number;
  billedBaseS: number;
  imageUsd: number;
  videoUsd: number;
  voiceUsd: number;
  totalUsd: number;
};

/**
 * Estimation hors musique (tapis déjà acheté) d'un film 90 s : ~16 plans, ~5 héros Seedance
 * (hook / tender / climax, éventuellement répétés), le reste HappyWan, ~800 caractères de voix.
 * QA 12/12/2026 : ≈ 21 $ — à la place des forfaits ~1 $ vidéo / 0,6 $ voix.
 */
export function estimateFilmCostUsd(opts?: {
  plans?: number;
  heroPlans?: number;
  planSeconds?: number;
  voiceChars?: number;
  env?: NodeJS.ProcessEnv;
}): FilmCostEstimate {
  const env = opts?.env ?? process.env;
  const plans = opts?.plans ?? 16;
  const heroPlans = opts?.heroPlans ?? 5;
  const planSeconds = opts?.planSeconds ?? 6;
  const voiceChars = opts?.voiceChars ?? 800;
  const basePlans = Math.max(0, plans - heroPlans);
  const billedHeroS = billedSeconds(planSeconds, 4, 15);
  const billedBaseS = billedSeconds(planSeconds, 2, 45);
  const imageUsd = round4(plans * imageUsdPerShot(env));
  const videoUsd = round4(heroPlans * billedHeroS * SEEDANCE_20_USD_PER_S + basePlans * billedBaseS * HAPPY_WAN_USD_PER_S);
  const voiceUsd = round4((voiceChars / 1000) * elevenLabsUsdPer1k(env));
  return {
    plans,
    heroPlans,
    billedHeroS,
    billedBaseS,
    imageUsd,
    videoUsd,
    voiceUsd,
    totalUsd: round4(imageUsd + videoUsd + voiceUsd),
  };
}

export function formatCostLog(orderId: string, events: { step: string; costUsd?: number }[], totalUsd: number): string {
  const parts = events
    .filter((e) => e.costUsd !== undefined)
    .map((e) => `${e.step}=${(e.costUsd ?? 0).toFixed(2)}`);
  return `[pipeline:cost] ${orderId} total ${totalUsd.toFixed(2)} USD${parts.length ? " (" + parts.join(" ") + ")" : ""}`;
}

function round4(n: number): number {
  return Math.round(n * 10000) / 10000;
}
