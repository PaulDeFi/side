/**
 * Modèle « plans héros » : Seedance 2.0 image-to-video (720p, 4 à 15 s, 0,3034 $/s sur fal, vérifié 12/12/2026).
 * L'ancien id fal-ai/bytedance/seedance/v1/pro/fast/... est « no longer supported » côté fal. Surcharge : VIDEO_MODEL.
 */
export const SEEDANCE_I2V = "bytedance/seedance-2.0/image-to-video";
export const HAPPY_WAN_I2V = "alibaba/happy-wan/image-to-video";
export const NANO_BANANA_PRO = "fal-ai/nano-banana-pro/edit";

export const DEFAULT_CLIP_SECONDS = 10;
export const DEFAULT_RESOLUTION = "720p";

export function allowPaidPipeline(env: NodeJS.ProcessEnv = process.env): boolean {
  return (env.PREVIEW_IMAGE_PROVIDER || "").toLowerCase() !== "mock";
}

export function pipelineProviders(env: NodeJS.ProcessEnv = process.env) {
  const clip = Number(env.VIDEO_CLIP_SECONDS);
  return {
    video: env.VIDEO_PROVIDER || "fal",
    videoModel: env.VIDEO_MODEL || SEEDANCE_I2V,
    videoFallbackModel: env.VIDEO_FALLBACK_MODEL || HAPPY_WAN_I2V,
    /** Plans calmes (larges, ambiance) : moins cher que Seedance. Mettre VIDEO_BASE_MODEL=$VIDEO_MODEL pour tout en Seedance. */
    videoBaseModel: env.VIDEO_BASE_MODEL || HAPPY_WAN_I2V,
    /** Types de plans rendus avec Seedance (hook, tendresse, climax). Surcharge : VIDEO_HERO_PLANS. */
    heroPlanTypes: (env.VIDEO_HERO_PLANS ?? "hook,tender,climax")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    /** Plafond de dépense vidéo par film (USD) : le rendu s'arrête avant de le dépasser. */
    videoBudgetUsd: Number.isFinite(Number(env.VIDEO_BUDGET_USD)) && Number(env.VIDEO_BUDGET_USD) > 0 ? Number(env.VIDEO_BUDGET_USD) : 25,
    clipSeconds: Number.isFinite(clip) && clip > 0 ? clip : DEFAULT_CLIP_SECONDS,
    resolution: env.VIDEO_RESOLUTION || DEFAULT_RESOLUTION,
    image: env.IMAGE_PROVIDER || "fal",
    imageModel: env.IMAGE_MODEL || NANO_BANANA_PRO,
    llm: env.LLM_PROVIDER || "anthropic",
    music: env.MUSIC_PROVIDER || "files",
  };
}

/** Lu à chaque accès pour que les tests puissent changer l'env. */
export const PROVIDERS = {
  get video() {
    return pipelineProviders().video;
  },
  get videoModel() {
    return pipelineProviders().videoModel;
  },
  get videoFallbackModel() {
    return pipelineProviders().videoFallbackModel;
  },
  get videoBaseModel() {
    return pipelineProviders().videoBaseModel;
  },
  get heroPlanTypes() {
    return pipelineProviders().heroPlanTypes;
  },
  get videoBudgetUsd() {
    return pipelineProviders().videoBudgetUsd;
  },
  get clipSeconds() {
    return pipelineProviders().clipSeconds;
  },
  get resolution() {
    return pipelineProviders().resolution;
  },
  get image() {
    return pipelineProviders().image;
  },
  get imageModel() {
    return pipelineProviders().imageModel;
  },
  get llm() {
    return pipelineProviders().llm;
  },
  get music() {
    return pipelineProviders().music;
  },
};
