import assert from "node:assert/strict";
import test from "node:test";
import { existsSync } from "node:fs";
import sharp from "sharp";
import { EMPTY_DRAFT } from "./funnel.ts";
import { POSTER_FONT_PATH, posterFontLoaded, renderPosterText, resolvePosterFont } from "./poster-font.ts";
import {
  composePreviewPoster,
  filmPosterTitle,
  characterPrompt,
  imagePrompt,
  overlayPoster,
  posterProviderMode,
  shouldCallPaidImageApi,
  wrapPosterTitle,
} from "./poster.ts";
import { callFal, callGemini, FAL_IMAGE_MODEL_DEFAULT, GEMINI_IMAGE_MODEL_DEFAULT, POSTER_COST_USD } from "./poster-providers.ts";
import { aiPosterMax, allowAiPosterHit } from "./rate-limit.ts";

function jpegResponse(buf: Buffer): Response {
  return new Response(buf, { status: 200, headers: { "Content-Type": "image/jpeg" } });
}

test("titre d'affiche : Prénom et la magie de Noël", () => {
  const draft = { ...EMPTY_DRAFT, recipientFirstName: "Léa" };
  assert.equal(filmPosterTitle(draft), "Léa et la magie de Noël");
  assert.deepEqual(wrapPosterTitle("Léa et la magie de Noël"), ["Léa et la magie de Noël"]);
  assert.ok(wrapPosterTitle("Jean-Baptiste-Marie et la magie de Noël", 20).length >= 2);
  assert.match(imagePrompt(draft), /Aucun texte/);
  const couple = {
    ...EMPTY_DRAFT,
    recipient: "mari" as const,
    recipientFirstName: "Léa",
    buyerFirstName: "Paul",
  };
  assert.equal(filmPosterTitle(couple), "Paul & Léa et la magie de Noël");
  assert.match(imagePrompt(couple), /DEUX personnes/);
  assert.equal(POSTER_COST_USD, 0.15);
  assert.equal(GEMINI_IMAGE_MODEL_DEFAULT, "gemini-3-pro-image-preview");
  assert.equal(FAL_IMAGE_MODEL_DEFAULT, "fal-ai/nano-banana-pro/edit");
});

test("les portraits demandent un rendu 3D Pixar, pas de l'aquarelle", () => {
  const prompt = characterPrompt(EMPTY_DRAFT, "recipient", "Léa");
  assert.match(prompt, /Pixar/i);
  assert.match(prompt, /3D/);
  assert.match(prompt, /pas d'aquarelle/i);
  assert.match(prompt, /identité/i);
  assert.match(prompt, /lunettes/i);
  assert.doesNotMatch(prompt, /style aquarelle/i);
  const poster = imagePrompt(EMPTY_DRAFT);
  assert.match(poster, /Pixar/i);
  assert.match(poster, /3D/);
  assert.doesNotMatch(poster, /style conte aquarelle/i);
});

test("la police Onest est embarquée et sharp la charge", async () => {
  assert.equal(existsSync(POSTER_FONT_PATH), true);
  assert.equal(existsSync(resolvePosterFont()), true);
  assert.equal(posterFontLoaded(), true);
  const lea = await renderPosterText("Léa", 200, "#F6EBD8");
  const brand = await renderPosterText("Notre Conte de Noël", 200, "#C4A35A");
  assert.ok(lea.width > 20, `Léa trop étroit (${lea.width}) : tofu ?`);
  assert.ok(brand.width > lea.width * 2, "la marque doit être plus large que Léa");
  assert.ok(lea.height > 12);
});

test("overlay : JPEG 3:4 et pas d'appel réseau", async () => {
  const scene = await sharp({
    create: { width: 100, height: 80, channels: 3, background: { r: 10, g: 20, b: 30 } },
  })
    .jpeg()
    .toBuffer();
  const out = await overlayPoster(scene, "Léa et la magie de Noël");
  const meta = await sharp(out).metadata();
  assert.equal(meta.format, "jpeg");
  assert.equal(meta.width, 768);
  assert.equal(meta.height, 1024);
});

test("overlay : base non carrée et titre plus large que l'affiche", async () => {
  const scene = await sharp({
    create: { width: 1200, height: 400, channels: 3, background: { r: 28, g: 39, b: 64 } },
  })
    .jpeg()
    .toBuffer();
  const out = await overlayPoster(scene, "Paul & Léa et la magie de Noël");
  const meta = await sharp(out).metadata();
  assert.equal(meta.format, "jpeg");
  assert.equal(meta.width, 768);
  assert.equal(meta.height, 1024);
  const band = await sharp(out)
    .extract({ left: 80, top: 820, width: 608, height: 160 })
    .stats();
  const untitled = await sharp(scene).resize(768, 1024, { fit: "cover" }).extract({ left: 80, top: 820, width: 608, height: 160 }).stats();
  assert.notEqual(Math.round(band.channels[0].mean), Math.round(untitled.channels[0].mean));
});

test("Gemini parse une image mockée, sans réseau réel", async () => {
  const pixel = await sharp({
    create: { width: 8, height: 8, channels: 3, background: { r: 1, g: 2, b: 3 } },
  })
    .jpeg()
    .toBuffer();
  const buf = await callGemini({
    apiKey: "not-a-real-key",
    prompt: "test",
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ inlineData: { data: pixel.toString("base64") } }] } }],
        }),
      ),
  });
  assert.ok(buf.equals(pixel));
});

test("fal parse une URL mockée, sans réseau réel", async () => {
  const pixel = await sharp({
    create: { width: 8, height: 8, channels: 3, background: { r: 4, g: 5, b: 6 } },
  })
    .jpeg()
    .toBuffer();
  const buf = await callFal({
    apiKey: "not-a-real-key",
    prompt: "test",
    fetchImpl: async (url) => {
      if (String(url).includes("fal.run")) {
        return new Response(JSON.stringify({ images: [{ url: "https://example.test/p.jpg" }] }));
      }
      return jpegResponse(pixel);
    },
  });
  assert.ok(buf.equals(pixel));
});

test("sans clé et hors mock : template, fetch jamais appelé", async () => {
  const prev = {
    provider: process.env.PREVIEW_IMAGE_PROVIDER,
    gemini: process.env.GEMINI_API_KEY,
    fal: process.env.FAL_KEY,
  };
  process.env.PREVIEW_IMAGE_PROVIDER = "auto";
  delete process.env.GEMINI_API_KEY;
  delete process.env.FAL_KEY;
  try {
    assert.equal(shouldCallPaidImageApi(), false);
    const result = await composePreviewPoster({
      draft: { ...EMPTY_DRAFT, recipientFirstName: "Léa" },
      svg: "<svg />",
      ip: "test-no-key",
      fetchImpl: async () => {
        throw new Error("réseau interdit");
      },
    });
    assert.equal(result.kind, "template");
    assert.equal(result.path, undefined);
  } finally {
    if (prev.provider) process.env.PREVIEW_IMAGE_PROVIDER = prev.provider;
    else delete process.env.PREVIEW_IMAGE_PROVIDER;
    if (prev.gemini) process.env.GEMINI_API_KEY = prev.gemini;
    else delete process.env.GEMINI_API_KEY;
    if (prev.fal) process.env.FAL_KEY = prev.fal;
    else delete process.env.FAL_KEY;
  }
});

test("mode mock : JPEG stocké, fetch payant interdit", async () => {
  const prev = process.env.PREVIEW_IMAGE_PROVIDER;
  process.env.PREVIEW_IMAGE_PROVIDER = "mock";
  try {
    assert.equal(posterProviderMode(), "mock");
    assert.equal(shouldCallPaidImageApi(), false);
    const result = await composePreviewPoster({
      draft: { ...EMPTY_DRAFT, recipientFirstName: "Léa" },
      svg: "<svg />",
      ip: "test-mock",
      fetchImpl: async () => {
        throw new Error("réseau interdit en mock");
      },
    });
    assert.equal(result.kind, "ai");
    assert.equal(result.provider, "mock");
    assert.ok(result.path);
    assert.equal(result.costUsd, 0);
  } finally {
    if (prev) process.env.PREVIEW_IMAGE_PROVIDER = prev;
    else delete process.env.PREVIEW_IMAGE_PROVIDER;
  }
});

test("Gemini en erreur : repli template si fal absent", async () => {
  const prev = {
    provider: process.env.PREVIEW_IMAGE_PROVIDER,
    gemini: process.env.GEMINI_API_KEY,
    fal: process.env.FAL_KEY,
  };
  process.env.PREVIEW_IMAGE_PROVIDER = "gemini";
  process.env.GEMINI_API_KEY = "fake-key";
  delete process.env.FAL_KEY;
  try {
    const result = await composePreviewPoster({
      draft: { ...EMPTY_DRAFT, recipientFirstName: "Léa" },
      svg: "<svg />",
      ip: `fail-${Date.now()}`,
      fetchImpl: async () => new Response("nope", { status: 500 }),
    });
    assert.equal(result.kind, "template");
  } finally {
    if (prev.provider) process.env.PREVIEW_IMAGE_PROVIDER = prev.provider;
    else delete process.env.PREVIEW_IMAGE_PROVIDER;
    if (prev.gemini) process.env.GEMINI_API_KEY = prev.gemini;
    else delete process.env.GEMINI_API_KEY;
    if (prev.fal) process.env.FAL_KEY = prev.fal;
    else delete process.env.FAL_KEY;
  }
});

test("quota IA : 3 appels puis refus (limite par défaut)", () => {
  assert.equal(aiPosterMax(), Number(process.env.PREVIEW_AI_MAX_PER_IP || 3));
});

test("allowAiPosterHit refuse après le plafond", async () => {
  const prev = process.env.PREVIEW_AI_MAX_PER_IP;
  process.env.PREVIEW_AI_MAX_PER_IP = "2";
  const ip = `quota-${Date.now()}`;
  try {
    assert.equal(await allowAiPosterHit(ip), true);
    assert.equal(await allowAiPosterHit(ip), true);
    assert.equal(await allowAiPosterHit(ip), false);
  } finally {
    if (prev) process.env.PREVIEW_AI_MAX_PER_IP = prev;
    else delete process.env.PREVIEW_AI_MAX_PER_IP;
  }
});
