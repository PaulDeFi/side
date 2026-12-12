#!/usr/bin/env node
// Voix off d'un film : texte -> voix -> contrôle des prénoms -> mastering -> mix avec la vidéo.
//
//   node scripts/voiceover.mjs --script narration.txt --out out/lea-thomas \
//     [--names prenoms.json] [--video film.mp4] [--music musique.mp3] [--video-audio 0.25] \
//     [--engine elevenlabs|say] [--target -14]
//
// narration.txt : un paragraphe = un segment, séparés par une ligne vide.
//   Une ligne « [pause 1.5] » ajoute 1,5 s de silence.
// prenoms.json : { "Ilyès": "Ilièsse", "Maëlys": "Maélisse" } — orthographe envoyée à la voix.
// Sans ELEVENLABS_API_KEY, l'engine est « say » (voix macOS, gratuite, pour tester la chaîne).
//
// Sortie : voice.wav (voix seule, -16 LUFS), final.m4a ou final.mp4 (-14 LUFS, pic ≤ -1 dBTP),
// report.json. Code de sortie 1 si un contrôle échoue : le fichier ne part pas.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const args = parseArgs(process.argv.slice(2));
if (!args.script || !args.out) {
  console.error("Usage : node scripts/voiceover.mjs --script narration.txt --out dossier [--names prenoms.json] [--video film.mp4] [--music musique.mp3]");
  process.exit(2);
}

const KEY = process.env.ELEVENLABS_API_KEY;
const ENGINE = args.engine || (KEY ? "elevenlabs" : "say");
// Matilda : voix chaude et posée, choisie le 2026-12-11 sur un extrait de conte (prénoms tous compris).
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || "XrExE9yKIg1WjnnlVkGX";
const MODEL = process.env.ELEVENLABS_MODEL || "eleven_v3";
const SAY_VOICE = process.env.SAY_VOICE || "Thomas";
const TARGET = Number(args.target ?? -14); // réseaux sociaux / mobile
const VOICE_TARGET = -16;
const MAX_TP = -1;
const RETRIES = 2;
const SR = 48000;

if (ENGINE === "elevenlabs" && (!KEY || !VOICE_ID)) {
  fail("ElevenLabs demande ELEVENLABS_API_KEY et ELEVENLABS_VOICE_ID.");
}

const out = path.resolve(args.out);
const segDir = path.join(out, "segments");
mkdirSync(segDir, { recursive: true });

const names = args.names ? JSON.parse(readFileSync(args.names, "utf8")) : {};
const blocks = readFileSync(args.script, "utf8")
  .split(/\n\s*\n/)
  .map((b) => b.trim())
  .filter(Boolean);

const report = { engine: ENGINE, voice: ENGINE === "say" ? SAY_VOICE : VOICE_ID, segments: [], checks: [] };
const parts = [];

for (const [i, block] of blocks.entries()) {
  const pause = block.match(/^\[pause\s+([\d.]+)\]$/i);
  if (pause) {
    parts.push(silence(Number(pause[1]), path.join(segDir, `pause-${i}.wav`)));
    continue;
  }
  const spoken = applyNames(block, names);
  const expected = [...new Set([...Object.keys(names).filter((n) => block.includes(n)), ...capitalizedNames(block)])];
  let seg;
  let attempt = 0;
  let check = { ok: true, missing: [] };
  do {
    seg = await synth(spoken, path.join(segDir, `seg-${String(i).padStart(2, "0")}`), attempt);
    if (ENGINE === "elevenlabs" && expected.length) {
      check = await checkNames(seg, expected, names);
    }
    attempt++;
  } while (!check.ok && attempt <= RETRIES);
  report.segments.push({ index: i, text: block, spoken, file: path.basename(seg), names: expected, ...check, attempts: attempt });
  parts.push(toWav(seg, seg.replace(/\.\w+$/, ".wav")));
  parts.push(silence(0.6, path.join(segDir, `gap-${i}.wav`)));
}

// 1. Voix seule, nettoyée et nivelée.
const rawVoice = path.join(out, "voice-raw.wav");
const list = path.join(out, "concat.txt");
writeFileSync(list, parts.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join("\n"));
ff(["-f", "concat", "-safe", "0", "-i", list, "-ar", SR, "-ac", 1, rawVoice]);
const voice = path.join(out, "voice.wav");
loudnorm(rawVoice, voice, VOICE_TARGET, -1.5, 7, "highpass=f=80,lowpass=f=14000,acompressor=threshold=-20dB:ratio=2.5:attack=10:release=150");
const voiceDur = duration(voice);

// 2. Mix : voix + musique baissée sous la voix + son de la vidéo.
const filmDur = args.video ? duration(args.video) : voiceDur + 1.5;
report.durations = { voice: round(voiceDur), film: round(filmDur) };
report.checks.push({ name: "voix ≤ film", ok: voiceDur <= filmDur + 0.05, detail: `${round(voiceDur)} s de voix pour ${round(filmDur)} s de film` });

const inputs = ["-i", voice];
let graph = `[0:a]aresample=${SR},apad,atrim=0:${filmDur},asplit=2[v][vsc];`;
const beds = [];
if (args.music) {
  inputs.push("-stream_loop", "-1", "-i", args.music);
  const m = inputs.filter((x) => x === "-i").length - 1;
  graph += `[${m}:a]aresample=${SR},atrim=0:${filmDur},volume=-14dB,afade=t=out:st=${Math.max(0, filmDur - 2)}:d=2[mraw];`;
  graph += `[mraw][vsc]sidechaincompress=threshold=0.02:ratio=6:attack=30:release=500[m];`;
  beds.push("[m]");
} else {
  graph += `[vsc]anullsink;`;
}
if (args.video && hasAudio(args.video)) {
  inputs.push("-i", args.video);
  const vi = inputs.filter((x) => x === "-i").length - 1;
  graph += `[${vi}:a]aresample=${SR},atrim=0:${filmDur},volume=${args["video-audio"] ?? 0.25}[fx];`;
  beds.push("[fx]");
}
graph += `[v]${beds.join("")}amix=inputs=${1 + beds.length}:duration=first:normalize=0[mix]`;
const mixed = path.join(out, "mix-raw.wav");
ff([...inputs, "-filter_complex", graph, "-map", "[mix]", "-ac", 2, "-ar", SR, mixed]);

// 3. Mastering final, deux passes.
const master = path.join(out, "master.wav");
loudnorm(mixed, master, TARGET, MAX_TP - 0.5, 9, "alimiter=limit=0.84:level=false");

let final = path.join(out, "final.m4a");
if (args.video) {
  final = path.join(out, "final.mp4");
  ff(["-i", args.video, "-i", master, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", final]);
} else {
  ff(["-i", master, "-c:a", "aac", "-b:a", "192k", final]);
}

// 4. Contrôles sur le fichier livré, pas sur l'intermédiaire.
const m = measure(final);
report.final = { file: final, ...m };
report.checks.push({ name: `volume ${TARGET} LUFS ±1`, ok: Math.abs(m.lufs - TARGET) <= 1, detail: `${m.lufs} LUFS` });
report.checks.push({ name: `pic ≤ ${MAX_TP} dBTP`, ok: m.truePeak <= MAX_TP, detail: `${m.truePeak} dBTP` });
report.checks.push({ name: "pas de trou de son > 3 s", ok: m.longestSilence <= 3, detail: `${m.longestSilence} s` });
const badNames = report.segments.filter((s) => !s.ok);
report.checks.push({
  name: "prénoms entendus",
  ok: ENGINE !== "elevenlabs" ? null : badNames.length === 0,
  detail: ENGINE !== "elevenlabs" ? "non vérifié (voix macOS)" : badNames.map((s) => `segment ${s.index} : ${s.missing.join(", ")}`).join(" ; ") || "tous",
});
report.ok = report.checks.every((c) => c.ok !== false);
writeFileSync(path.join(out, "report.json"), JSON.stringify(report, null, 2));

for (const c of report.checks) console.log(`${c.ok === null ? "–" : c.ok ? "✓" : "✗"} ${c.name} : ${c.detail}`);
console.log(report.ok ? `OK → ${final}` : `ÉCHEC → ${final} ne part pas. Voir report.json`);
process.exit(report.ok ? 0 : 1);

// ---------------------------------------------------------------------------

async function synth(text, base, attempt) {
  if (ENGINE === "say") {
    const f = `${base}.aiff`;
    run("say", ["-v", SAY_VOICE, "-r", "175", "-o", f, text]);
    return f;
  }
  const hash = createHash("sha1").update(`${VOICE_ID}|${MODEL}|${text}|${attempt}`).digest("hex").slice(0, 10);
  const f = `${base}-${hash}.mp3`;
  if (existsSync(f)) return f; // pas de double facturation
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: { "xi-api-key": KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        model_id: MODEL,
        language_code: MODEL.includes("multilingual_v2") ? undefined : "fr",
        voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.2, use_speaker_boost: true },
        seed: attempt ? undefined : 42,
      }),
    },
  );
  if (!res.ok) fail(`ElevenLabs TTS ${res.status} : ${(await res.text()).slice(0, 300)}`);
  writeFileSync(f, Buffer.from(await res.arrayBuffer()));
  return f;
}

// Transcrit le segment et vérifie que chaque prénom y est. Accepte le prénom ou sa graphie phonétique.
async function checkNames(file, expected, map) {
  const form = new FormData();
  form.append("model_id", "scribe_v1");
  form.append("language_code", "fra");
  form.append("file", new Blob([readFileSync(file)]), path.basename(file));
  const res = await fetch("https://api.elevenlabs.io/v1/speech-to-text", {
    method: "POST",
    headers: { "xi-api-key": KEY },
    body: form,
  });
  if (!res.ok) return { ok: false, missing: expected, transcript: `STT ${res.status}` };
  const { text } = await res.json();
  // Compare la prononciation, pas l'orthographe : « Gaël » entendu vaut « Gaëlle ».
  const heard = text.split(/[\s,.;:!?'’"«»()-]+/).filter(Boolean).map(phon);
  const said = (w) => heard.some((h) => sameName(h, phon(w)));
  const missing = expected.filter((n) => !said(n) && !(map[n] && map[n].split(/\s+/).every(said)));
  return { ok: missing.length === 0, missing, transcript: text };
}

function applyNames(text, map) {
  let t = text;
  for (const [name, spoken] of Object.entries(map)) t = t.replaceAll(name, spoken);
  return t;
}

function capitalizedNames(text) {
  // Mots en majuscule hors début de phrase : les prénoms, moins le vocabulaire de Noël.
  const common = new Set(["Noël", "Père", "Mère", "Saint", "Nicolas", "Papa", "Maman", "Mamie", "Papi", "Joyeux"]);
  return [...new Set(text.match(/(?<=[^.!?:…»]\s)[A-ZÀ-Ý][a-zà-ÿ]+/g) || [])].filter((w) => !common.has(w));
}

function norm(s) {
  return s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z]/g, "");
}

// Égal, ou une lettre d'écart pour un nom de 4 lettres et plus (Léa ≠ Léo).
export function sameName(a, b) {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1) return false;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length] <= 1;
}

// Approximation phonétique française, assez pour comparer des prénoms.
export function phon(s) {
  return norm(s)
    .replace(/ph/g, "f")
    .replace(/ch(?=[lr])/g, "k")
    .replace(/qu|c(?=[aou])|ck/g, "k")
    .replace(/y/g, "i")
    .replace(/h/g, "")
    .replace(/(.)\1+/g, "$1")
    .replace(/(?<=.)(es|e|s|t|d|x|z)$/, "");
}

function toWav(src, dst) {
  ff(["-i", src, "-ar", SR, "-ac", 1, dst]);
  return dst;
}

function silence(sec, dst) {
  ff(["-f", "lavfi", "-i", `anullsrc=r=${SR}:cl=mono`, "-t", sec, dst]);
  return dst;
}

function loudnorm(src, dst, I, TP, LRA, pre) {
  const chain = (extra) => `${pre},loudnorm=I=${I}:TP=${TP}:LRA=${LRA}${extra}`;
  const p1 = run("ffmpeg", ["-hide_banner", "-i", src, "-af", chain(":print_format=json"), "-f", "null", "-"]);
  const j = JSON.parse(p1.stderr.match(/\{[^{}]*"input_i"[^{}]*\}/)[0]);
  const measured = `:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`;
  ff(["-i", src, "-af", chain(measured), "-ar", SR, dst]);
}

function measure(file) {
  const r = run("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128=peak=true,silencedetect=n=-50dB:d=0.5", "-f", "null", "-"]);
  const summary = r.stderr.slice(r.stderr.lastIndexOf("Summary:"));
  const lufs = Number(summary.match(/I:\s+(-?[\d.]+) LUFS/)[1]);
  const truePeak = Number(summary.match(/Peak:\s+(-?[\d.inf]+) dBFS/)[1]);
  const silences = [...r.stderr.matchAll(/silence_duration: ([\d.]+)/g)].map((x) => Number(x[1]));
  return { lufs, truePeak, longestSilence: round(Math.max(0, ...silences)) };
}

function duration(file) {
  const r = run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]);
  return Number(r.stdout.trim());
}

function hasAudio(file) {
  return run("ffprobe", ["-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", file]).stdout.trim() !== "";
}

function ff(a) {
  run("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...a.map(String)]);
}

function run(cmd, a) {
  const r = spawnSync(cmd, a.map(String), { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0 && cmd !== "ffmpeg") fail(`${cmd} : ${r.stderr?.slice(0, 400)}`);
  if (r.status !== 0) fail(`ffmpeg : ${r.stderr.slice(-400)}`);
  return r;
}

function round(n) {
  return Math.round(n * 10) / 10;
}

function parseArgs(a) {
  const o = {};
  for (let i = 0; i < a.length; i++) if (a[i].startsWith("--")) o[a[i].slice(2)] = a[i + 1]?.startsWith("--") || a[i + 1] === undefined ? true : a[++i];
  return o;
}

function fail(msg) {
  console.error(msg);
  process.exit(1);
}
