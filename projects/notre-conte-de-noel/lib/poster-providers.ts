/** Appels image payants. En test / mock, passer fetchImpl — jamais de vraies clés. */

export const POSTER_TIMEOUT_MS = 60_000;
export const POSTER_COST_USD = 0.15;
export const GEMINI_IMAGE_MODEL_DEFAULT = "gemini-3-pro-image-preview";
export const FAL_IMAGE_MODEL_DEFAULT = "fal-ai/nano-banana-pro/edit";

export type PaidFetch = typeof fetch;

function assertNotMock(fetchImpl: PaidFetch | undefined): PaidFetch {
  if (process.env.PREVIEW_IMAGE_PROVIDER === "mock" && !fetchImpl) {
    throw new Error("Appel image payant interdit en mode mock.");
  }
  return fetchImpl ?? fetch;
}

async function timedFetch(
  fetchImpl: PaidFetch,
  url: string,
  init: RequestInit,
  timeoutMs = POSTER_TIMEOUT_MS,
): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetchImpl(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

function inlineFromGemini(json: unknown): Buffer | null {
  const root = json as {
    candidates?: { content?: { parts?: { inlineData?: { data?: string }; inline_data?: { data?: string } }[] } }[];
  };
  const parts = root.candidates?.[0]?.content?.parts ?? [];
  for (const part of parts) {
    const b64 = part.inlineData?.data || part.inline_data?.data;
    if (b64) return Buffer.from(b64, "base64");
  }
  return null;
}

function imageParts(photos: Buffer[]): unknown[] {
  return photos
    .filter((photo) => photo.length)
    .map((photo) => ({
      inline_data: { mime_type: "image/jpeg", data: photo.toString("base64") },
    }));
}

export async function callGemini(params: {
  apiKey: string;
  prompt: string;
  photo?: Buffer;
  photos?: Buffer[];
  model?: string;
  fetchImpl?: PaidFetch;
}): Promise<Buffer> {
  const fetchImpl = assertNotMock(params.fetchImpl);
  const model = params.model || process.env.GEMINI_IMAGE_MODEL || GEMINI_IMAGE_MODEL_DEFAULT;
  const refs = params.photos?.length ? params.photos : params.photo ? [params.photo] : [];
  const parts: unknown[] = [{ text: params.prompt }, ...imageParts(refs)];
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${params.apiKey}`;
  const res = await timedFetch(fetchImpl, url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: { responseModalities: ["IMAGE", "TEXT"] },
    }),
  });
  if (!res.ok) throw new Error(`Gemini image ${res.status}`);
  const buf = inlineFromGemini(await res.json());
  if (!buf) throw new Error("Gemini n'a pas renvoyé d'image.");
  return buf;
}

export async function callFal(params: {
  apiKey: string;
  prompt: string;
  photo?: Buffer;
  photos?: Buffer[];
  model?: string;
  fetchImpl?: PaidFetch;
  aspectRatio?: string;
  imageSize?: { width: number; height: number };
}): Promise<Buffer> {
  const fetchImpl = assertNotMock(params.fetchImpl);
  const model = params.model || process.env.IMAGE_MODEL || FAL_IMAGE_MODEL_DEFAULT;
  const refs = params.photos?.length ? params.photos : params.photo ? [params.photo] : [];
  const body: Record<string, unknown> = {
    prompt: params.prompt,
    aspect_ratio: params.aspectRatio || "3:4",
    image_size: params.imageSize || { width: 768, height: 1024 },
  };
  if (refs.length) {
    body.image_urls = refs.map((photo) => `data:image/jpeg;base64,${photo.toString("base64")}`);
  }
  const res = await timedFetch(fetchImpl, `https://fal.run/${model}`, {
    method: "POST",
    headers: {
      Authorization: `Key ${params.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`fal image ${res.status}`);
  const json = (await res.json()) as { images?: { url?: string }[]; image?: { url?: string } };
  const imageUrl = json.images?.[0]?.url || json.image?.url;
  if (!imageUrl) throw new Error("fal n'a pas renvoyé d'image.");
  const img = await timedFetch(fetchImpl, imageUrl, { method: "GET" });
  if (!img.ok) throw new Error(`fal image download ${img.status}`);
  return Buffer.from(await img.arrayBuffer());
}
