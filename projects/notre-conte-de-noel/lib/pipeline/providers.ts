/** Modèle vidéo par défaut : Seedance I2V 720p, clips de 10 s. Surcharge : VIDEO_MODEL. */
export const SEEDANCE_I2V = "fal-ai/bytedance/seedance/v1/pro/fast/image-to-video";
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
    clipSeconds: Number.isFinite(clip) && clip > 0 ? clip : DEFAULT_CLIP_SECONDS,
    resolution: env.VIDEO_RESOLUTION || DEFAULT_RESOLUTION,
    image: env.IMAGE_PROVIDER || "fal",
    imageModel: env.IMAGE_MODEL || NANO_BANANA_PRO,
    llm: env.LLM_PROVIDER || "anthropic",
    music: env.MUSIC_PROVIDER || "elevenlabs",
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
