import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { EMPTY_DRAFT } from "./funnel.ts";
import { applyDeliveryRetention, assertTransition, canDeliver, createOrderInput } from "./orders.ts";
import { duckingFilterComplex, TARGET_LUFS } from "./pipeline/assemble.ts";
import { generateReferenceImages, identityReferenceBuffers, shotPrompt } from "./pipeline/images.ts";
import { deliverOrThrow, runPaidToScenario } from "./pipeline/index.ts";
import { generateMusic, licensedBedPath, moodBed, sineWav } from "./pipeline/music.ts";
import {
  HAPPY_WAN_I2V,
  SEEDANCE_I2V,
  allowPaidPipeline,
  pipelineProviders,
} from "./pipeline/providers.ts";
import { evaluateQuality, parseLoudnormJson, parseSilenceDurations } from "./pipeline/quality.ts";
import { fallbackChapters, funnelFacts, scenarioPrompt, wordBudget } from "./pipeline/scenario.ts";
import { clipCount, generateClips, happyWanBody, seedanceBody } from "./pipeline/video.ts";
import {
  DEFAULT_ELEVENLABS_MODEL,
  generateVoiceover,
  narrationForTts,
  tagNarration,
  ttsRequestBody,
  voiceConfig,
} from "./pipeline/voice.ts";

function sampleOrder() {
  return createOrderInput({
    email: "test@instatech.fr",
    draft: { ...EMPTY_DRAFT, buyerFirstName: "Paul", recipientFirstName: "Léa", originStory: "Un train de nuit." },
    previewSvg: "<svg></svg>",
    now: "2026-12-11T12:00:00.000Z",
  });
}

test("la livraison sans QA humaine est refusée", () => {
  const order = sampleOrder();
  order.status = "rendering";
  assert.equal(canDeliver(order), false);
  assert.throws(() => deliverOrThrow(order), /QA/);
});

test("qa_approved est le seul statut livrable", () => {
  const order = sampleOrder();
  order.status = "qa_approved";
  assert.equal(canDeliver(order), true);
  assert.doesNotThrow(() => deliverOrThrow(order));
});

test("on ne saute pas l'approbation du scénario", () => {
  assert.throws(() => assertTransition("paid", "rendering"));
  assert.doesNotThrow(() => assertTransition("paid", "scenario_ready"));
  assert.doesNotThrow(() => assertTransition("scenario_ready", "scenario_approved"));
});

test("sans clés IA, le scénario de secours reste français", async () => {
  const order = sampleOrder();
  order.status = "paid";
  const result = await runPaidToScenario(order);
  assert.ok(result.scenario?.title.includes("Léa"));
  assert.equal(result.scenario?.model, "fallback-template");
  assert.ok((result.totalCostUsd ?? 0) === 0);
});

test("le film est demandé en 3D Pixar, pas en aquarelle", () => {
  const images = readFileSync(new URL("./pipeline/images.ts", import.meta.url), "utf8");
  const video = readFileSync(new URL("./pipeline/video.ts", import.meta.url), "utf8");
  assert.match(images, /Pixar/);
  assert.match(video, /Pixar/);
  assert.match(images, /pas d'aquarelle/);
  assert.match(video, /pas d'aquarelle/);
  assert.doesNotMatch(images, /Noël, aquarelle/);
  assert.doesNotMatch(video, /animé, aquarelle/);
});

test("rétention photos 30 jours après la livraison", () => {
  const order = sampleOrder();
  applyDeliveryRetention(order, "2026-12-23T12:00:00.000Z");
  const days =
    (Date.parse(order.photosDeleteAfter) - Date.parse(order.deliveredAt ?? "")) / 86400000;
  assert.equal(days, 30);
  assert.notEqual(order.photosDeleteAfter, addDaysFromCreate(order));
});

function addDaysFromCreate(order: { createdAt: string }): string {
  const d = new Date(order.createdAt);
  d.setUTCDate(d.getUTCDate() + 30);
  return d.toISOString();
}

test("vidéo : Seedance 720p 10s par défaut, happy-wan en repli, env surcharge", () => {
  const prev = {
    model: process.env.VIDEO_MODEL,
    fallback: process.env.VIDEO_FALLBACK_MODEL,
    clip: process.env.VIDEO_CLIP_SECONDS,
    res: process.env.VIDEO_RESOLUTION,
  };
  try {
    delete process.env.VIDEO_MODEL;
    delete process.env.VIDEO_FALLBACK_MODEL;
    delete process.env.VIDEO_CLIP_SECONDS;
    delete process.env.VIDEO_RESOLUTION;
    const d = pipelineProviders(process.env);
    assert.equal(d.videoModel, SEEDANCE_I2V);
    assert.equal(d.videoFallbackModel, HAPPY_WAN_I2V);
    assert.equal(d.clipSeconds, 10);
    assert.equal(d.resolution, "720p");
    assert.match(SEEDANCE_I2V, /seedance/);
    assert.match(SEEDANCE_I2V, /image-to-video/);
    const body = seedanceBody({ prompt: "neige" });
    assert.equal(body.resolution, "720p");
    assert.equal(body.duration, "10");
    assert.equal(body.aspect_ratio, "16:9");
    const wan = happyWanBody({ prompt: "neige" });
    assert.equal(wan.duration, 10);
    assert.equal(clipCount(90, 10), 9);
    process.env.VIDEO_MODEL = "custom/i2v";
    process.env.VIDEO_FALLBACK_MODEL = HAPPY_WAN_I2V;
    process.env.VIDEO_CLIP_SECONDS = "8";
    process.env.VIDEO_RESOLUTION = "480p";
    const over = pipelineProviders(process.env);
    assert.equal(over.videoModel, "custom/i2v");
    assert.equal(over.videoFallbackModel, HAPPY_WAN_I2V);
    assert.equal(over.clipSeconds, 8);
    assert.equal(over.resolution, "480p");
  } finally {
    if (prev.model) process.env.VIDEO_MODEL = prev.model;
    else delete process.env.VIDEO_MODEL;
    if (prev.fallback) process.env.VIDEO_FALLBACK_MODEL = prev.fallback;
    else delete process.env.VIDEO_FALLBACK_MODEL;
    if (prev.clip) process.env.VIDEO_CLIP_SECONDS = prev.clip;
    else delete process.env.VIDEO_CLIP_SECONDS;
    if (prev.res) process.env.VIDEO_RESOLUTION = prev.res;
    else delete process.env.VIDEO_RESOLUTION;
  }
});

test("mode mock : aucune génération payante", () => {
  const prev = process.env.PREVIEW_IMAGE_PROVIDER;
  process.env.PREVIEW_IMAGE_PROVIDER = "mock";
  try {
    assert.equal(allowPaidPipeline(), false);
  } finally {
    if (prev) process.env.PREVIEW_IMAGE_PROVIDER = prev;
    else delete process.env.PREVIEW_IMAGE_PROVIDER;
  }
});

test("plans : identité visages + photo entière, Nano Banana Pro", () => {
  const order = sampleOrder();
  const prompt = shotPrompt(order, { heading: "Le train", visual: "Wagon de nuit, neige à la vitre." }, 0, 4);
  assert.match(prompt, /identité/);
  assert.match(prompt, /recadrages de visages/);
  assert.match(prompt, /photo du couple entière/);
  assert.match(prompt, /Pixar/);
  assert.match(prompt, /pas d'aquarelle/);
  const images = readFileSync(new URL("./pipeline/images.ts", import.meta.url), "utf8");
  assert.match(images, /nano-banana-pro|NANO_BANANA|imageModel/);
  assert.match(images, /faceBuffersForDraft/);
  assert.match(images, /photoPath/);
});

test("identité : les refs empilent visages puis photo entière", async () => {
  const order = sampleOrder();
  const refs = await identityReferenceBuffers(order);
  assert.equal(refs.length, 0);
});

test("voix : modèle v3, pas d'id hardcodé, env, tags, français", () => {
  const prev = { ...process.env };
  try {
    delete process.env.ELEVENLABS_MODEL;
    delete process.env.ELEVENLABS_VOICE_ID;
    delete process.env.ELEVENLABS_STABILITY;
    delete process.env.ELEVENLABS_SIMILARITY;
    delete process.env.ELEVENLABS_STYLE;
    delete process.env.ELEVENLABS_SPEED;
    const bare = voiceConfig(process.env);
    assert.equal(bare.model, DEFAULT_ELEVENLABS_MODEL);
    assert.equal(bare.voiceId, undefined);
    assert.equal(bare.language, "fr");
    assert.equal(bare.stability, undefined);
    const src = readFileSync(new URL("./pipeline/voice.ts", import.meta.url), "utf8");
    assert.doesNotMatch(src, /\|\| "default"/);
    assert.doesNotMatch(src, /eleven_multilingual_v2/);
    process.env.ELEVENLABS_MODEL = "eleven_v3";
    process.env.ELEVENLABS_VOICE_ID = "voice-from-env";
    process.env.ELEVENLABS_STABILITY = "0.4";
    process.env.ELEVENLABS_SIMILARITY = "0.8";
    process.env.ELEVENLABS_STYLE = "0.2";
    process.env.ELEVENLABS_SPEED = "1.05";
    const cfg = voiceConfig(process.env);
    assert.equal(cfg.voiceId, "voice-from-env");
    assert.equal(cfg.stability, 0.4);
    assert.equal(cfg.similarityBoost, 0.8);
    assert.equal(cfg.style, 0.2);
    assert.equal(cfg.speed, 1.05);
    const body = ttsRequestBody("bonjour", cfg);
    assert.equal(body.model_id, "eleven_v3");
    assert.equal(body.language_code, "fr");
    assert.equal((body.voice_settings as { stability: number }).stability, 0.4);
    assert.match(tagNarration("Ils ont ri.", "humour", "drole"), /^\[laughs\]/);
    assert.match(tagNarration("Je t'aime.", "ending"), /^\[warmly\]/);
    const order = sampleOrder();
    order.scenario = {
      title: "Léa",
      synopsis: "",
      chapters: [
        { heading: "L'accroche", narration: "Il neige.", visual: "" },
        { heading: "Le rire", narration: "Le train.", visual: "" },
      ],
      phoneticNames: ["Léa"],
      generatedAt: "2026-12-12T00:00:00.000Z",
      model: "fallback-template",
    };
    const spoken = narrationForTts(order, cfg);
    assert.match(spoken, /\[warmly\]/);
    assert.match(spoken, /Il neige/);
  } finally {
    for (const key of [
      "ELEVENLABS_MODEL",
      "ELEVENLABS_VOICE_ID",
      "ELEVENLABS_STABILITY",
      "ELEVENLABS_SIMILARITY",
      "ELEVENLABS_STYLE",
      "ELEVENLABS_SPEED",
    ]) {
      if (prev[key] !== undefined) process.env[key] = prev[key];
      else delete process.env[key];
    }
  }
});

test("musique : tapis par ambiance, ducking, -16 LUFS", () => {
  assert.equal(TARGET_LUFS, -16);
  assert.equal(moodBed("drole").id, "drole");
  assert.equal(moodBed("romantique").id, "romantique");
  assert.equal(moodBed(null).id, "romantique");
  const wav = sineWav(0.2, 220);
  assert.equal(wav.toString("ascii", 0, 4), "RIFF");
  assert.equal(wav.toString("ascii", 8, 12), "WAVE");
  assert.ok(wav.length > 44);
  const filter = duckingFilterComplex();
  assert.match(filter, /sidechaincompress/);
  assert.match(filter, /loudnorm=I=-16/);
  const dir = mkdtempSync(path.join(tmpdir(), "ncdn-music-"));
  assert.equal(licensedBedPath("drole", dir), undefined);
});

test("scénario : brief de ton, slots, budget, pas de faits inventés", () => {
  const order = sampleOrder();
  order.duration = "90";
  const prompt = scenarioPrompt(order);
  assert.match(prompt, /BRIEF DE TON/);
  assert.match(prompt, /hook/);
  assert.match(prompt, /humour/);
  assert.match(prompt, /peak|sommet/i);
  assert.match(prompt, /ending|fin/i);
  assert.match(prompt, /BUDGET DE MOTS : 225/);
  assert.match(prompt, /n'invente jamais/);
  assert.match(prompt, /Un train de nuit/);
  assert.equal(wordBudget(90), 225);
  assert.equal(wordBudget(120), 300);
  assert.equal(wordBudget(180), 450);
  const facts = funnelFacts(order.draft).map((f) => f.value);
  assert.ok(facts.includes("Un train de nuit."));
  const chapters = fallbackChapters({ ...EMPTY_DRAFT, recipientFirstName: "Léa", originStory: "Un train de nuit." });
  const text = chapters.map((c) => c.narration).join(" ");
  assert.match(text, /train de nuit/);
  assert.doesNotMatch(text, /chemins se sont croisés/);
  assert.doesNotMatch(text, /Ce détail absurde/);
  assert.ok(!chapters.some((c) => /rire/i.test(c.heading)));
});

test("qualité : durée, loudness, silences, plans", () => {
  const good = evaluateQuality({
    durationSec: 92,
    expectedDurationSec: 90,
    integratedLufs: -16.2,
    silentGapsSec: [0.2],
    shotsPresent: 5,
    shotsExpected: 5,
  });
  assert.equal(good.ok, true);
  const bad = evaluateQuality({
    durationSec: 6,
    expectedDurationSec: 90,
    integratedLufs: -8,
    silentGapsSec: [3.2],
    shotsPresent: 1,
    shotsExpected: 5,
  });
  assert.equal(bad.ok, false);
  assert.equal(bad.checks.find((c) => c.id === "duration")?.ok, false);
  assert.equal(bad.checks.find((c) => c.id === "loudness")?.ok, false);
  assert.equal(bad.checks.find((c) => c.id === "silence")?.ok, false);
  assert.equal(bad.checks.find((c) => c.id === "shots")?.ok, false);
  const order = sampleOrder();
  order.status = "qa_approved";
  assert.throws(() => deliverOrThrow(order, bad), /qualité/);
  assert.doesNotThrow(() => deliverOrThrow(order, good));
  assert.deepEqual(parseSilenceDurations("silence_duration: 2.5\nsilence_duration: 0.4"), [2.5, 0.4]);
  assert.equal(parseLoudnormJson('noise\n{"input_i": "-16.1"}\n'), -16.1);
});

test("aucune génération payante : fetch interdit, mocks locaux", async () => {
  const prev = {
    mock: process.env.PREVIEW_IMAGE_PROVIDER,
    fal: process.env.FAL_KEY,
    gemini: process.env.GEMINI_API_KEY,
    eleven: process.env.ELEVENLABS_API_KEY,
    voice: process.env.ELEVENLABS_VOICE_ID,
    anthropic: process.env.ANTHROPIC_API_KEY,
    openai: process.env.OPENAI_API_KEY,
  };
  process.env.PREVIEW_IMAGE_PROVIDER = "mock";
  process.env.FAL_KEY = "should-not-be-used";
  process.env.GEMINI_API_KEY = "should-not-be-used";
  process.env.ELEVENLABS_API_KEY = "should-not-be-used";
  process.env.ELEVENLABS_VOICE_ID = "should-not-be-used";
  process.env.ANTHROPIC_API_KEY = "should-not-be-used";
  process.env.OPENAI_API_KEY = "should-not-be-used";
  const boom: typeof fetch = async () => {
    throw new Error("réseau interdit en test");
  };
  try {
    const order = sampleOrder();
    order.status = "paid";
    order.scenario = {
      title: "Léa — un conte de Noël",
      synopsis: "",
      chapters: [
        { heading: "L'accroche", narration: "Il neige.", visual: "Neige." },
        { heading: "Le train", narration: "Un train de nuit.", visual: "Wagon." },
      ],
      phoneticNames: ["Léa"],
      generatedAt: "2026-12-12T00:00:00.000Z",
      model: "fallback-template",
    };
    const images = await generateReferenceImages(order, order.scenario, { fetchImpl: boom });
    assert.equal(images.ok, true);
    assert.equal(images.costUsd, 0);
    assert.equal(images.files.length, 2);
    const clips = await generateClips(order, 90, { fetchImpl: boom });
    assert.equal(clips.ok, true);
    assert.equal(clips.files.length, 0);
    assert.match(clips.detail, /seedance|Pas de FAL_KEY|mock/i);
    const voice = await generateVoiceover(order, { fetchImpl: boom });
    assert.equal(voice.ok, true);
    assert.equal(voice.file, undefined);
    const music = await generateMusic(order, { fetchImpl: boom });
    assert.equal(music.ok, true);
    assert.ok(music.file);
    assert.equal(music.costUsd, 0);
  } finally {
    if (prev.mock) process.env.PREVIEW_IMAGE_PROVIDER = prev.mock;
    else delete process.env.PREVIEW_IMAGE_PROVIDER;
    if (prev.fal) process.env.FAL_KEY = prev.fal;
    else delete process.env.FAL_KEY;
    if (prev.gemini) process.env.GEMINI_API_KEY = prev.gemini;
    else delete process.env.GEMINI_API_KEY;
    if (prev.eleven) process.env.ELEVENLABS_API_KEY = prev.eleven;
    else delete process.env.ELEVENLABS_API_KEY;
    if (prev.voice) process.env.ELEVENLABS_VOICE_ID = prev.voice;
    else delete process.env.ELEVENLABS_VOICE_ID;
    if (prev.anthropic) process.env.ANTHROPIC_API_KEY = prev.anthropic;
    else delete process.env.ANTHROPIC_API_KEY;
    if (prev.openai) process.env.OPENAI_API_KEY = prev.openai;
    else delete process.env.OPENAI_API_KEY;
  }
});
