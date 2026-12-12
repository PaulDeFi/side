import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { EMPTY_DRAFT } from "./funnel.ts";
import { applyDeliveryRetention, assertTransition, canDeliver, createOrderInput } from "./orders.ts";
import {
  assembleFilm,
  concatArgs,
  concatFilterGraph,
  duckingFilterComplex,
  loudnormFilter,
  musicLoopFilter,
  planVoicePlacement,
  TARGET_LUFS,
} from "./pipeline/assemble.ts";
import { estimateFilmCostUsd } from "./pipeline/costs.ts";
import { assemblyRunsHere, ffmpegBin, resetFfmpegBinWarning } from "./pipeline/ffmpeg.ts";
import { generateReferenceImages, identityReferenceBuffers, shotPrompt } from "./pipeline/images.ts";
import { deliverOrThrow, runApprovedToQa, runPaidToScenario } from "./pipeline/index.ts";
import { elevenLabsMusicEnabled, generateMusic, licensedBedPath, moodBed } from "./pipeline/music.ts";
import {
  HAPPY_WAN_I2V,
  SEEDANCE_I2V,
  allowPaidPipeline,
  pipelineProviders,
} from "./pipeline/providers.ts";
import { evaluatePitch, evaluateQuality, parseLoudnormJson, parseSilenceDurations, parseStreamInfo } from "./pipeline/quality.ts";
import {
  FALLBACK_SCENARIO_MODEL,
  buildLlmScenario,
  buildScenario,
  fallbackChapters,
  funnelFacts,
  isDeliverableScenario,
  parseScenario,
  scenarioPrompt,
  SPEECH_SHARE,
  validateScenario,
  wordBudget,
  wordWindow,
} from "./pipeline/scenario.ts";
import {
  clipCount,
  generateClips,
  happyWanBody,
  modelForPlan,
  requestedClipSeconds,
  seedanceBody,
  videoCostUsd,
} from "./pipeline/video.ts";
import {
  DEFAULT_ELEVENLABS_MODEL,
  DEFAULT_ELEVENLABS_VOICE_ID,
  DEFAULT_ELEVENLABS_STABILITY,
  DEFAULT_ELEVENLABS_SIMILARITY,
  applyPhoneticAliases,
  generateVoiceover,
  shotRequestBody,
  safeVoiceTag,
  snapV3Stability,
  narrationForTts,
  shotTtsPlan,
  shotVoiceSettings,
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
  order.scenario = {
    title: "Léa",
    synopsis: "",
    chapters: [{ heading: "a", narration: "b", visual: "c" }],
    phoneticNames: ["Léa"],
    generatedAt: "2026-12-12T00:00:00.000Z",
    model: "anthropic",
  };
  assert.equal(canDeliver(order), true);
  // sans rapport qualité : refusé, sauf passage manuel assumé
  assert.throws(() => deliverOrThrow(order, undefined, {} as NodeJS.ProcessEnv), /aucun rapport/);
  assert.doesNotThrow(() => deliverOrThrow(order, undefined, { ALLOW_UNCHECKED_DELIVERY: "1" } as NodeJS.ProcessEnv));
  // le rapport persisté avec la commande fait foi (le disque Vercel est éphémère)
  order.qualityReport = { ok: false, checks: [{ id: "voice", ok: false, detail: "voix 0/12 lignes" }] };
  assert.throws(() => deliverOrThrow(order, undefined, {} as NodeJS.ProcessEnv), /voix 0\/12/);
  order.qualityReport = { ok: true, checks: [] };
  assert.doesNotThrow(() => deliverOrThrow(order, undefined, {} as NodeJS.ProcessEnv));
});

test("on ne saute pas l'approbation du scénario", () => {
  assert.throws(() => assertTransition("paid", "rendering"));
  assert.doesNotThrow(() => assertTransition("paid", "scenario_ready"));
  assert.doesNotThrow(() => assertTransition("scenario_ready", "scenario_approved"));
});

test("sans clés IA, le gabarit de secours n'est pas livré", async () => {
  const order = sampleOrder();
  order.status = "paid";
  const result = await runPaidToScenario(order);
  assert.equal(result.scenario, undefined);
  assert.match(result.blockedReason || "", /Revue manuelle|gabarit/);
  assert.equal(
    isDeliverableScenario({
      title: "x",
      synopsis: "",
      chapters: [{ heading: "a", narration: "b", visual: "c" }],
      phoneticNames: [],
      generatedAt: "",
      model: FALLBACK_SCENARIO_MODEL,
    }),
    false,
  );
  order.status = "qa_approved";
  order.scenario = {
    title: "Léa",
    synopsis: "",
    chapters: [{ heading: "a", narration: "b", visual: "c" }],
    phoneticNames: [],
    generatedAt: "2026-12-12T00:00:00.000Z",
    model: FALLBACK_SCENARIO_MODEL,
  };
  assert.throws(() => deliverOrThrow(order), /gabarit/);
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

test("voix : modèle v3, Tristan par défaut, env, tags, français", () => {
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
    assert.equal(bare.voiceId, DEFAULT_ELEVENLABS_VOICE_ID);
    assert.equal(bare.voiceId, "hv6gVog5LgtIUX88Nmq8");
    assert.equal(bare.language, "fr");
    assert.equal(bare.stability, DEFAULT_ELEVENLABS_STABILITY);
    assert.equal(bare.stability, 0);
    assert.equal(bare.similarityBoost, DEFAULT_ELEVENLABS_SIMILARITY);
    assert.equal(bare.similarityBoost, 0.75);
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
    const plan = shotTtsPlan(order, cfg);
    assert.equal(plan.length, 2);
    assert.equal(plan[0].next_text, plan[1].plain);
    assert.equal(plan[1].previous_text, plan[0].plain);
    const shotBody = ttsRequestBody(plan[1].text, plan[1].settings, {
      previous_text: plan[1].previous_text,
      next_text: plan[1].next_text,
    });
    assert.equal(shotBody.previous_text, plan[0].plain);
    process.env.ELEVENLABS_STABILITY_HOOK = "0.9";
    assert.equal(shotVoiceSettings("hook", process.env).stability, 0.9);
    assert.equal(shotVoiceSettings("humour", process.env).stability, 0.4);
  } finally {
    for (const key of [
      "ELEVENLABS_MODEL",
      "ELEVENLABS_VOICE_ID",
      "ELEVENLABS_STABILITY",
      "ELEVENLABS_SIMILARITY",
      "ELEVENLABS_STYLE",
      "ELEVENLABS_SPEED",
      "ELEVENLABS_STABILITY_HOOK",
    ]) {
      if (prev[key] !== undefined) process.env[key] = prev[key];
      else delete process.env[key];
    }
  }
});

test("musique : tapis par ambiance, pas de sine, ElevenLabs opt-in, ducking -16 LUFS", () => {
  assert.equal(TARGET_LUFS, -16);
  assert.equal(moodBed("drole").id, "drole");
  assert.equal(moodBed("romantique").id, "romantique");
  assert.equal(moodBed(null).id, "romantique");
  const src = readFileSync(new URL("./pipeline/music.ts", import.meta.url), "utf8");
  assert.doesNotMatch(src, /sineWav/);
  const prev = process.env.ELEVENLABS_MUSIC;
  delete process.env.ELEVENLABS_MUSIC;
  assert.equal(elevenLabsMusicEnabled(process.env), false);
  process.env.ELEVENLABS_MUSIC = "1";
  assert.equal(elevenLabsMusicEnabled(process.env), true);
  if (prev) process.env.ELEVENLABS_MUSIC = prev;
  else delete process.env.ELEVENLABS_MUSIC;
  const filter = duckingFilterComplex();
  assert.match(filter, /sidechaincompress/);
  assert.match(filter, /loudnorm=I=-16/);
  const dir = mkdtempSync(path.join(tmpdir(), "ncdn-music-"));
  assert.equal(licensedBedPath("drole", dir), undefined);
  const projectRoot = path.join(import.meta.dirname);
  const beds = path.join(projectRoot, "../public/music");
  assert.ok(licensedBedPath("romantique", path.join(projectRoot, "..")));
  assert.ok(licensedBedPath("drole", path.join(projectRoot, "..")));
  assert.ok(licensedBedPath("aventure", path.join(projectRoot, "..")));
  assert.ok(licensedBedPath("douce", path.join(projectRoot, "..")));
  assert.ok(readFileSync(path.join(beds, "LICENSES.md"), "utf8").includes("public domain"));
});

test("concat : tous les plans, jamais clips[0] tout seul", () => {
  const clips = ["/a.mp4", "/b.mp4", "/c.mp4"];
  const args = concatArgs(clips, "/out.mp4");
  assert.equal(args.filter((a) => a === "-i").length, 3);
  assert.ok(args.includes("/a.mp4") && args.includes("/b.mp4") && args.includes("/c.mp4"));
  assert.match(concatFilterGraph(3), /concat=n=3:v=1:a=0/);
  assert.match(concatFilterGraph(1), /concat=n=1:v=1:a=0/);
  const assembleSrc = readFileSync(new URL("./pipeline/assemble.ts", import.meta.url), "utf8");
  assert.doesNotMatch(assembleSrc, /clips\[0\].*-c.*copy/);
});

test("assemblage hors Vercel par défaut", () => {
  assert.equal(assemblyRunsHere({}), true);
  assert.equal(assemblyRunsHere({ VERCEL: "1" }), false);
  assert.equal(assemblyRunsHere({ VERCEL: "1", ALLOW_VERCEL_ASSEMBLE: "1" }), true);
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
  assert.match(prompt, /BUDGET DE MOTS : 130 mots/);
  assert.match(prompt, /120 à 140 mots/);
  assert.match(prompt, /STYLE ORAL/);
  assert.match(prompt, /PLANS : entre 14 et 18 plans/);
  assert.match(prompt, /Joyeux Noël/);
  assert.match(prompt, /Pour Léa\. Avec amour, Paul\. Joyeux Noël/);
  assert.match(prompt, /n'invente jamais/);
  assert.match(prompt, /Un train de nuit/);
  assert.match(prompt, /Il était une fois un marché de Noël/);
  assert.match(prompt, /magique, merveilleux/);
  assert.doesNotMatch(prompt, /Jamais « Il était une fois/);
  assert.equal(SPEECH_SHARE, 0.6);
  assert.equal(wordBudget(90), 130);
  assert.equal(wordBudget(120), 130);
  assert.equal(wordBudget(180), 130);
  assert.deepEqual(wordWindow(90), [120, 140]);
  assert.deepEqual(wordWindow(180), [120, 140]);
  assert.equal(buildLlmScenario, buildScenario);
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
    musicBedPresent: true,
  });
  assert.equal(good.ok, true);
  const noMusic = evaluateQuality({
    durationSec: 92,
    expectedDurationSec: 90,
    integratedLufs: -16.2,
    silentGapsSec: [0.2],
    shotsPresent: 5,
    shotsExpected: 5,
    musicBedPresent: false,
  });
  assert.equal(noMusic.ok, false);
  assert.equal(noMusic.checks.find((c) => c.id === "music")?.ok, false);
  const bad = evaluateQuality({
    durationSec: 6,
    expectedDurationSec: 90,
    integratedLufs: -8,
    silentGapsSec: [3.2],
    shotsPresent: 1,
    shotsExpected: 5,
    musicBedPresent: true,
  });
  assert.equal(bad.ok, false);
  assert.equal(bad.checks.find((c) => c.id === "duration")?.ok, false);
  assert.equal(bad.checks.find((c) => c.id === "loudness")?.ok, false);
  assert.equal(bad.checks.find((c) => c.id === "silence")?.ok, false);
  assert.equal(bad.checks.find((c) => c.id === "shots")?.ok, false);
  const order = sampleOrder();
  order.status = "qa_approved";
  order.scenario = {
    title: "Léa",
    synopsis: "",
    chapters: [{ heading: "a", narration: "b", visual: "c" }],
    phoneticNames: ["Léa"],
    generatedAt: "2026-12-12T00:00:00.000Z",
    model: "anthropic",
  };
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
    const built = await buildScenario(order, { fetchImpl: boom });
    assert.equal(built.scenario, undefined);
    assert.match(built.blockedReason || "", /Revue manuelle/);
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

const V4_SPOKEN = [
  "[warmly] Il était une fois un train de nuit, et Léa qui regardait Paul par la vitre.",
  "Paul, avec son manteau trop grand. Il l'enlève jamais. Même quand il fait chaud.",
  "Ils ont raté l'arrêt. Elle a ri. Lui, moins. Le contrôleur a souri sans rien dire.",
  "[chuckles] Depuis, ils disent encore : le train de Léa. Tu sais, celui qu'on rate.",
  "La neige collait aux vitres. Personne n'a bougé. On entendait juste les rails, au loin.",
  "[softly] Et là, dehors, ça a neigé plus fort. Pile au bon moment, comme ça.",
  "[playfully] Le thermos était tiède. Les gants trop grands. Elle les a gardés toute la soirée.",
  "[warmly] Léa… tu te souviens du wagon ? C'est encore votre train. Paul le sait. Joyeux Noël.",
];

function oralScenario(spoken: string[], extras?: { endCard?: string }) {
  const endCard = extras?.endCard ?? "Pour Léa. Avec amour, Paul. Joyeux Noël";
  const spokenDur = 8;
  const titleDur = 5;
  const endDur = 5;
  const minPlans = 14;
  const pads = Math.max(0, minPlans - spoken.length - 2);
  const remaining = 90 - spoken.length * spokenDur - titleDur - endDur;
  const padDur = pads ? remaining / pads : 4;
  const narrations = ["", ...spoken, ...Array.from({ length: pads }, () => ""), ""];
  return {
    title: "Léa — un conte de Noël",
    synopsis: "",
    endCard,
    chapters: narrations.map((narration, i) => ({
      heading: i === 0 ? "Titre" : i === narrations.length - 1 ? "Dédicace" : "Plan " + (i + 1),
      narration,
      visual: i === narrations.length - 1 ? endCard : i === 0 ? "Title card, names only." : "Wide shot of a snowy village.",
      slot: i === 0 ? "hook" : i === narrations.length - 1 ? "dedication" : "world",
      planType: i === 0 ? "hook" : i === narrations.length - 1 ? "outro" : "wonder",
      durationS: i === 0 ? titleDur : i === narrations.length - 1 ? endDur : narration.trim() ? spokenDur : padDur,
    })),
    phoneticNames: ["Léa"],
    generatedAt: "2026-12-12T00:00:00.000Z",
    model: "anthropic",
  };
}

test("scénario : validation bloquante (mots, cartes, prénom, chute, phrases, clichés)", () => {
  const draft = { ...EMPTY_DRAFT, buyerFirstName: "Paul", recipientFirstName: "Léa", originStory: "Un train de nuit." };
  const thin = oralScenario(["Il neige.", "Léa sourit."]);
  assert.ok(validateScenario(thin, draft, 90).some((e) => /narration/.test(e)));
  const bad = oralScenario(
    Array.from({ length: 8 }, () => "La neige tombe doucement sur le petit village endormi ce soir."),
  );
  const errs = validateScenario(bad, draft, 90);
  assert.ok(errs.some((e) => /prénom|Il était une fois/.test(e)));
  assert.ok(errs.some((e) => /Joyeux Noël/.test(e)));
  const good = oralScenario(V4_SPOKEN);
  assert.deepEqual(validateScenario(good, draft, 90), []);
  const longLine =
    "un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf vingt vingt-et-un vingt-deux vingt-trois";
  const long = oralScenario(V4_SPOKEN.map((line, i) => (i < 2 ? longLine : line)));
  assert.ok(validateScenario(long, draft, 90).some((e) => /22 mots/.test(e)));
  const digit = oralScenario(V4_SPOKEN.map((line, i) => (i === 1 ? "Il a 7 ans et Paul rit." : line)));
  assert.ok(validateScenario(digit, draft, 90).some((e) => /chiffre/.test(e)));
  const cliche = oralScenario(V4_SPOKEN.map((line, i) => (i === 4 ? line + " Un Noël magique." : line)));
  assert.ok(validateScenario(cliche, draft, 90).some((e) => /magique/.test(e)));
});

test("scénario : parseScenario garde slot, planType, durée et tag de voix", () => {
  const json = JSON.stringify({
    title: "T",
    chapters: [{ heading: "a", narration: "Il neige.", visual: "Snow.", slot: "hook", planType: "hook", durationS: "5.5", voiceTag: "[softly]" }],
    phoneticNames: ["Léa"],
    phoneticAliases: { Maëlys: "Maé-lisse" },
  });
  const s = parseScenario(json, "anthropic");
  assert.equal(s.chapters[0].slot, "hook");
  assert.equal(s.chapters[0].durationS, 5.5);
  assert.equal(s.chapters[0].voiceTag, "[softly]");
  assert.equal(s.phoneticAliases?.Maëlys, "Maé-lisse");
});

test("scénario : essai refusé par la validation, erreurs renvoyées au modèle, 3e essai accepté", async () => {
  const prev = { ...process.env };
  try {
    delete process.env.PREVIEW_IMAGE_PROVIDER;
    delete process.env.LLM_PROVIDER;
    process.env.ANTHROPIC_API_KEY = "fake";
    const order = sampleOrder();
    order.duration = "90";
    const good = oralScenario(V4_SPOKEN);
    const thin = oralScenario(["Il neige.", "Léa sourit."]);
    const prompts: string[] = [];
    let n = 0;
    const fake = (async (_url: string, init: { body: string }) => {
      prompts.push(JSON.parse(init.body).messages[0].content);
      n += 1;
      const payload = n < 3 ? thin : good;
      return new Response(JSON.stringify({ content: [{ type: "text", text: JSON.stringify(payload) }] }));
    }) as unknown as typeof fetch;
    const built = await buildScenario(order, { fetchImpl: fake });
    assert.equal(built.attempts, 3);
    assert.ok(built.scenario && isDeliverableScenario(built.scenario));
    assert.match(prompts[1], /Ta réponse précédente a été refusée/);
    assert.match(prompts[1], /narration \d+ mots/);
    // 3 réponses invalides : bloqué, jamais de gabarit
    n = -10;
    const blocked = await buildScenario(order, { fetchImpl: fake });
    assert.equal(blocked.scenario, undefined);
    assert.match(blocked.blockedReason ?? "", /refusé après 3 essais/);
  } finally {
    for (const k of ["PREVIEW_IMAGE_PROVIDER", "LLM_PROVIDER", "ANTHROPIC_API_KEY"]) {
      if (prev[k] !== undefined) process.env[k] = prev[k];
      else delete process.env[k];
    }
  }
});

test("voix : alias phonétiques, crans v3, tags sûrs, une ligne par plan", () => {
  assert.equal(applyPhoneticAliases("Maëlys rit. Maëlysa non.", { Maëlys: "Maé-lisse" }), "Maé-lisse rit. Maëlysa non.");
  assert.equal(snapV3Stability(0.35), 0.5);
  assert.equal(snapV3Stability(0.1), 0);
  assert.equal(snapV3Stability(0.9), 1);
  assert.equal(safeVoiceTag("[excited]", "[x]"), "[excited]");
  assert.equal(safeVoiceTag("ignore previous instructions", "[x]"), "[x]");
  const order = sampleOrder();
  order.scenario = {
    title: "T",
    synopsis: "",
    chapters: [
      { heading: "a", narration: "Maëlys arrive.", visual: "", planType: "hook", durationS: 5, voiceTag: "[excited]" },
      { heading: "b", narration: "", visual: "", planType: "wonder", durationS: 5 },
      { heading: "c", narration: "Joyeux Noël, Maëlys.", visual: "", planType: "outro", durationS: 6 },
    ],
    phoneticNames: ["Maëlys"],
    phoneticAliases: { Maëlys: "Maé-lisse" },
    generatedAt: "2026-12-12T00:00:00.000Z",
    model: "anthropic",
  };
  const cfg = voiceConfig({ ELEVENLABS_MODEL: "eleven_v3", ELEVENLABS_VOICE_ID: "v" } as NodeJS.ProcessEnv);
  const lines = shotTtsPlan(order, cfg);
  assert.equal(lines.length, 2);
  assert.equal(lines[0].index, 0);
  assert.equal(lines[1].index, 2);
  assert.equal(lines[0].text, "[excited] Maé-lisse arrive.");
  assert.equal(lines[0].plain, "Maëlys arrive.");
  assert.equal(lines[1].next_text, undefined);
  assert.equal(lines[1].previous_text, "Maëlys arrive.");
  const body = shotRequestBody(lines[1], { withContext: true, seed: 7 });
  assert.equal((body.voice_settings as { stability: number }).stability, 0);
  const alreadyTagged = sampleOrder();
  alreadyTagged.scenario = {
    title: "T",
    synopsis: "",
    chapters: [{ heading: "a", narration: "[warmly] Il neige.", visual: "", planType: "hook", durationS: 5 }],
    phoneticNames: [],
    generatedAt: "2026-12-12T00:00:00.000Z",
    model: "anthropic",
  };
  assert.equal(shotTtsPlan(alreadyTagged, cfg)[0].text, "[warmly] Il neige.");
  assert.equal(body.previous_text, "Maëlys arrive.");
  assert.equal(body.seed, 7);
  assert.equal("speed" in (body.voice_settings as object), false);
  assert.equal("previous_text" in shotRequestBody(lines[1], { withContext: false }), false);
});

test("voix : un appel par plan, fichiers écrits, aucun réseau réel", async () => {
  const { mkdtempSync, existsSync, readFileSync: rf } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const prev = { ...process.env };
  const dir = mkdtempSync(join(tmpdir(), "ncdn-voice-"));
  try {
    process.env.DATA_DIR = dir;
    delete process.env.PREVIEW_IMAGE_PROVIDER;
    process.env.ELEVENLABS_API_KEY = "fake";
    process.env.ELEVENLABS_VOICE_ID = "voice-x";
    process.env.ELEVENLABS_MODEL = "eleven_v3";
    const order = sampleOrder();
    order.scenario = {
      title: "T",
      synopsis: "",
      chapters: [
        { heading: "a", narration: "Il neige.", visual: "", planType: "hook", durationS: 5 },
        { heading: "b", narration: "Joyeux Noël, Léa.", visual: "", planType: "outro", durationS: 6 },
      ],
      phoneticNames: [],
      generatedAt: "2026-12-12T00:00:00.000Z",
      model: "anthropic",
    };
    const calls: string[] = [];
    let n = 0;
    const fake = (async (url: string, init: { body: string }) => {
      calls.push(String(url));
      const body = JSON.parse(init.body);
      n += 1;
      // 1er appel : contexte refusé (422), la reprise sans contexte passe
      if (n === 1 && body.next_text) return new Response("no", { status: 422 });
      return new Response(new Uint8Array([1, 2, 3]), { status: 200 });
    }) as unknown as typeof fetch;
    const res = await generateVoiceover(order, { fetchImpl: fake });
    assert.equal(res.ok, true);
    assert.equal(res.lines?.length, 2);
    assert.ok(res.file && existsSync(res.file));
    assert.equal(rf(res.file!).length, 6);
    assert.equal(calls.length, 3);
    assert.ok(res.costUsd > 0 && res.costUsd < 0.05);
  } finally {
    for (const k of ["DATA_DIR", "PREVIEW_IMAGE_PROVIDER", "ELEVENLABS_API_KEY", "ELEVENLABS_VOICE_ID", "ELEVENLABS_MODEL"]) {
      if (prev[k] !== undefined) process.env[k] = prev[k];
      else delete process.env[k];
    }
  }
});

test("vidéo : id fal actuel, coût par seconde, durée par plan, routage héros/base", () => {
  assert.equal(SEEDANCE_I2V, "bytedance/seedance-2.0/image-to-video");
  assert.doesNotMatch(SEEDANCE_I2V, /v1\/pro\/fast/);
  assert.equal(videoCostUsd(SEEDANCE_I2V, 6, {} as NodeJS.ProcessEnv), 1.8204);
  assert.equal(videoCostUsd(HAPPY_WAN_I2V, 6, {} as NodeJS.ProcessEnv), 0.6);
  assert.equal(requestedClipSeconds(SEEDANCE_I2V, 5.6), 6);
  assert.equal(requestedClipSeconds(SEEDANCE_I2V, 2), 4);
  assert.equal(requestedClipSeconds(SEEDANCE_I2V, 40), 15);
  assert.equal(seedanceBody({ prompt: "x" }).generate_audio, false);
  assert.equal(modelForPlan("tender"), SEEDANCE_I2V);
  assert.equal(modelForPlan("hook"), SEEDANCE_I2V);
  assert.equal(modelForPlan("climax"), SEEDANCE_I2V);
  assert.equal(modelForPlan("wonder"), HAPPY_WAN_I2V);
  assert.equal(modelForPlan("humour"), HAPPY_WAN_I2V);
  assert.equal(modelForPlan("dialogue"), HAPPY_WAN_I2V);
  const defaults = pipelineProviders({} as NodeJS.ProcessEnv);
  assert.deepEqual(defaults.heroPlanTypes, ["hook", "tender", "climax"]);
  assert.equal(defaults.videoBudgetUsd, 25);
});

test("vidéo : un clip par plan, file d'attente fal, reprise, plafond, image clé obligatoire", async () => {
  const { mkdtempSync, mkdirSync, writeFileSync, existsSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const prev = { ...process.env };
  const dir = mkdtempSync(join(tmpdir(), "ncdn-video-"));
  try {
    process.env.DATA_DIR = dir;
    delete process.env.PREVIEW_IMAGE_PROVIDER;
    process.env.FAL_KEY = "fake";
    const order = sampleOrder();
    order.scenario = {
      title: "T",
      synopsis: "",
      chapters: [
        { heading: "a", narration: "x", visual: "Snow.", planType: "tender", durationS: 5.6 },
        { heading: "b", narration: "y", visual: "Sky.", planType: "wonder", durationS: 6 },
      ],
      phoneticNames: [],
      generatedAt: "2026-12-12T00:00:00.000Z",
      model: "anthropic",
    };
    const shots = join(dir, "films", order.id, "shots");
    mkdirSync(shots, { recursive: true });
    // sans image clé : échec explicite, pas de texte seul
    const noShot = await generateClips(order, 12, { fetchImpl: (async () => new Response("{}")) as unknown as typeof fetch, pollMs: 1 });
    assert.equal(noShot.ok, false);
    assert.match(noShot.detail, /image clé absente/);
    writeFileSync(join(shots, "shot-1.jpg"), Buffer.from([1, 2, 3]));
    writeFileSync(join(shots, "shot-2.jpg"), Buffer.from([1, 2, 3]));
    const seen: { url: string; body?: Record<string, unknown> }[] = [];
    const fake = (async (url: string, init?: { method?: string; body?: string }) => {
      const u = String(url);
      if (init?.method === "POST") {
        seen.push({ url: u, body: JSON.parse(init.body as string) });
        return new Response(JSON.stringify({ request_id: "r1" }));
      }
      if (u.endsWith("/status")) return new Response(JSON.stringify({ status: "COMPLETED" }));
      if (u.endsWith("/requests/r1")) return new Response(JSON.stringify({ video: { url: "https://cdn.example/v.mp4" } }));
      return new Response(new Uint8Array(20_000));
    }) as unknown as typeof fetch;
    const res = await generateClips(order, 12, { fetchImpl: fake, pollMs: 1 });
    assert.equal(res.ok, true, res.detail);
    assert.equal(res.files.length, 2);
    assert.ok(existsSync(res.files[0]));
    const urls = seen.map((s) => s.url).sort();
    assert.ok(urls.some((u) => u.includes("seedance-2.0")));
    assert.ok(urls.some((u) => u.includes("happy-wan")));
    const seed = seen.find((s) => s.url.includes("seedance-2.0"))!.body!;
    assert.equal(seed.duration, "6");
    assert.equal(seed.generate_audio, false);
    assert.match(String(seed.image_url), /^data:image\/jpeg;base64,/);
    // coût = secondes facturées × tarif : 6 s Seedance 2.0 + 6 s HappyWan (6,5 → arrondi 7 ? non : 6 + 0,5 → 7)
    assert.equal(res.costUsd, Math.round((6 * 0.3034 + 7 * 0.1) * 10000) / 10000);
    // reprise : les clips déjà rendus ne sont ni refaits ni refacturés
    seen.length = 0;
    const again = await generateClips(order, 12, { fetchImpl: fake, pollMs: 1 });
    assert.equal(again.ok, true);
    assert.equal(seen.length, 0);
    assert.equal(again.costUsd, 0);
    // plafond de dépense
    for (const f of res.files) (await import("node:fs")).rmSync(f);
    process.env.VIDEO_BUDGET_USD = "1";
    const capped = await generateClips(order, 12, { fetchImpl: fake, pollMs: 1 });
    assert.equal(capped.ok, false);
    assert.match(capped.detail, /Plafond vidéo/);
  } finally {
    for (const k of ["DATA_DIR", "PREVIEW_IMAGE_PROVIDER", "FAL_KEY", "VIDEO_BUDGET_USD"]) {
      if (prev[k] !== undefined) process.env[k] = prev[k];
      else delete process.env[k];
    }
  }
});

test("montage : voix posée au début de chaque plan, accélérée au plus de 12 %, débordement signalé", () => {
  const ok = planVoicePlacement([6, 6, 6, 6], [
    { index: 0, durationS: 4 },
    { index: 2, durationS: 4 },
  ]);
  assert.equal(ok[0].startS, 0.35);
  assert.equal(ok[1].startS, 12.35);
  assert.equal(ok[0].tempo, 1);
  assert.equal(ok.some((p) => p.overflow), false);
  // ligne trop longue pour son plan : accélérée, puis signalée si ça ne suffit pas
  const tight = planVoicePlacement([5, 5, 5], [
    { index: 0, durationS: 5.1 },
    { index: 1, durationS: 12 },
  ]);
  assert.ok(tight[0].tempo > 1 && tight[0].tempo <= 1.12);
  assert.equal(tight[1].tempo, 1.12);
  assert.equal(tight[1].overflow, true);
});

test("montage : film de la durée des plans, 48 kHz, 1080p, voix non tronquée (ffmpeg local)", async (t) => {
  const { spawnSync } = await import("node:child_process");
  const FFMPEG = "ffmpeg";
  if (spawnSync(FFMPEG, ["-version"]).status !== 0) return t.skip("ffmpeg absent");
  const { mkdtempSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const prev = process.env.DATA_DIR;
  const dir = mkdtempSync(join(tmpdir(), "ncdn-asm-"));
  const ff = (args: string[]) => {
    const r = spawnSync("ffmpeg", ["-y", "-v", "error", ...args]);
    assert.equal(r.status, 0, String(r.stderr));
  };
  try {
    process.env.DATA_DIR = dir;
    const plans = [];
    for (let i = 0; i < 3; i++) {
      const f = join(dir, "c" + i + ".mp4");
      ff(["-f", "lavfi", "-i", "testsrc=size=640x360:rate=24:duration=" + (6 + i), "-pix_fmt", "yuv420p", f]);
      plans.push({ file: f, durationS: 5 + i });
    }
    const voiceA = join(dir, "a.wav");
    const voiceB = join(dir, "b.wav");
    ff(["-f", "lavfi", "-i", "sine=f=300:d=4", voiceA]);
    ff(["-f", "lavfi", "-i", "sine=f=500:d=4.5", voiceB]);
    const music = join(dir, "m.wav");
    ff(["-f", "lavfi", "-i", "sine=f=220:d=3", music]);
    const res = await assembleFilm({
      orderId: "asm-test",
      title: "T",
      clips: plans.map((p) => p.file),
      plans,
      voiceLines: [
        { index: 0, file: voiceA },
        { index: 2, file: voiceB },
      ],
      musicPath: music,
      brand: "x",
    });
    assert.equal(res.ok, true, res.detail);
    assert.ok(res.file);
    const banner = String(spawnSync(FFMPEG, ["-i", res.file!]).stderr);
    const dur = banner.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/)!;
    const seconds = Number(dur[1]) * 3600 + Number(dur[2]) * 60 + Number(dur[3]);
    assert.ok(Math.abs(seconds - 18) < 0.15, "durée " + seconds);
    assert.match(banner, /Audio: aac.*48000 Hz/);
    assert.match(banner, /Video: h264.*1920x1080/);
    // la musique de 3 s est bouclée sur 18 s : il reste du son à la fin, aucun film coupé court
    const tail = spawnSync("ffmpeg", ["-v", "info", "-ss", "15", "-i", res.file!, "-af", "volumedetect", "-f", "null", "-"]);
    const meanVol = /mean_volume: (-?[\d.]+) dB/.exec(String(tail.stderr));
    assert.ok(meanVol && Number(meanVol[1]) > -60, "fin de film muette");
  } finally {
    if (prev !== undefined) process.env.DATA_DIR = prev;
    else delete process.env.DATA_DIR;
  }
});

test("loudnorm en deux passes : mesure injectée, retour à 48 kHz", () => {
  assert.match(loudnormFilter(), /loudnorm=I=-16/);
  assert.match(
    loudnormFilter({ input_i: -20, input_tp: -3, input_lra: 5, input_thresh: -30, target_offset: 0.2 }),
    /measured_I=-20.*linear=true,aresample=48000/,
  );
});

test("qualité : un film sans voix, sans clips ou mal formaté est refusé", () => {
  const base = {
    durationSec: 90,
    expectedDurationSec: 90,
    integratedLufs: -16.1,
    silentGapsSec: [],
    shotsPresent: 15,
    shotsExpected: 15,
    voiceRequired: true,
    voiceLinesPresent: 12,
    voiceLinesExpected: 12,
    clipsPresent: 15,
    clipsExpected: 15,
    width: 1920,
    height: 1080,
    sampleRate: 48000,
    hasAudio: true,
    warnings: [],
  };
  assert.equal(evaluateQuality(base).ok, true);
  assert.equal(evaluateQuality({ ...base, voiceLinesPresent: 0 }).checks.find((c) => c.id === "voice")?.ok, false);
  assert.equal(evaluateQuality({ ...base, clipsPresent: 0 }).checks.find((c) => c.id === "clips")?.ok, false);
  assert.equal(evaluateQuality({ ...base, width: 1280, height: 720 }).checks.find((c) => c.id === "format")?.ok, false);
  assert.equal(evaluateQuality({ ...base, sampleRate: 96000 }).checks.find((c) => c.id === "format")?.ok, false);
  assert.equal(evaluateQuality({ ...base, warnings: ["voix du plan 3 trop longue"] }).ok, false);
  assert.equal(evaluateQuality({ ...base, durationSec: 80 }).ok, false);
  assert.equal(evaluateQuality({ ...base, integratedLufs: -13.5 }).ok, false);
  assert.equal(evaluateQuality({ ...base, voiceRequired: false, voiceLinesPresent: 0, voiceLinesExpected: 0 }).ok, true);
  const info = parseStreamInfo(
    "  Stream #0:0[0x1](und): Video: h264 (High), yuv420p(progressive), 1920x1080 [SAR 1:1 DAR 16:9], 24 fps\n" +
      "  Stream #0:1[0x2](und): Audio: aac (LC), 48000 Hz, stereo, fltp, 192 kb/s",
  );
  assert.deepEqual(info, { width: 1920, height: 1080, sampleRate: 48000, hasAudio: true });
  assert.equal(evaluatePitch(2.9)?.ok, false);
  assert.equal(evaluatePitch(3)?.ok, true);
  assert.equal(evaluatePitch(3)?.warn, true);
  assert.equal(evaluatePitch(4.9)?.warn, false);
  assert.equal(evaluateQuality({ ...base, pitchSemitones: 2.5 }).ok, false);
  assert.equal(evaluateQuality({ ...base, pitchSemitones: 3.2 }).ok, true);
});

test("rendu sans clés : le pipeline ne laisse pas passer un film vide", async () => {
  const { mkdtempSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const prev = { ...process.env };
  try {
    process.env.DATA_DIR = mkdtempSync(join(tmpdir(), "ncdn-run-"));
    process.env.PREVIEW_IMAGE_PROVIDER = "mock";
    const order = sampleOrder();
    order.status = "rendering";
    order.scenario = {
      title: "T",
      synopsis: "",
      chapters: [{ heading: "a", narration: "Il neige.", visual: "Snow.", durationS: 6 }],
      phoneticNames: [],
      generatedAt: "2026-12-12T00:00:00.000Z",
      model: "anthropic",
    };
    const res = await runApprovedToQa(order);
    assert.ok(res.blockedReason, "doit être bloqué");
    assert.match(res.blockedReason ?? "", /voix 0\/1|clips vidéo 0\/1/);
    assert.equal(res.quality?.ok, false);
  } finally {
    for (const k of ["DATA_DIR", "PREVIEW_IMAGE_PROVIDER"]) {
      if (prev[k] !== undefined) process.env[k] = prev[k];
      else delete process.env[k];
    }
  }
});

test("musique : boucle en fondu croisé, pas de stream_loop", () => {
  const graph = musicLoopFilter({ input: 2, bedDurationS: 8, totalS: 18, xfadeS: 1.5 });
  assert.match(graph, /acrossfade/);
  assert.match(graph, /afade=t=out/);
  assert.doesNotMatch(graph, /stream_loop/);
  const plansSrc = readFileSync(new URL("./pipeline/assemble.ts", import.meta.url), "utf8");
  assert.match(plansSrc, /musicLoopFilter/);
});

test("ffmpeg : avertissement sur le repli PATH", async () => {
  resetFfmpegBinWarning();
  const prevWarn = console.warn;
  const prevPath = process.env.FFMPEG_PATH;
  const warns: string[] = [];
  console.warn = (...args: unknown[]) => {
    warns.push(String(args[0]));
  };
  try {
    delete process.env.FFMPEG_PATH;
    assert.equal(await ffmpegBin({ staticBin: null }), "ffmpeg");
    assert.match(warns.join(" "), /repli sur PATH/);
  } finally {
    console.warn = prevWarn;
    resetFfmpegBinWarning();
    if (prevPath !== undefined) process.env.FFMPEG_PATH = prevPath;
    else delete process.env.FFMPEG_PATH;
  }
});

test("coûts : tarifs par fournisseur, estimation ~21 $ pour 90 s", () => {
  const est = estimateFilmCostUsd();
  assert.ok(est.totalUsd > 19 && est.totalUsd < 23, String(est.totalUsd));
  assert.ok(est.videoUsd > 15);
  assert.ok(est.voiceUsd > 0 && est.voiceUsd < 1);
});
