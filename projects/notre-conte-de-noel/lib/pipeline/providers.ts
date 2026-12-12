export const PROVIDERS = {
  video: process.env.VIDEO_PROVIDER || "fal",
  videoModel: process.env.VIDEO_MODEL || "alibaba/happy-wan/image-to-video",
  image: process.env.IMAGE_PROVIDER || "fal",
  imageModel: process.env.IMAGE_MODEL || "fal-ai/nano-banana-pro/edit",
  llm: process.env.LLM_PROVIDER || "anthropic",
  music: process.env.MUSIC_PROVIDER || "elevenlabs",
};
