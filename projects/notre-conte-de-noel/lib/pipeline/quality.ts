import { existsSync, readFileSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { writableDataDir } from "../storage.ts";
import { parseFfmpegDuration } from "./ffmpeg.ts";
import { TARGET_LUFS } from "./music.ts";
import { runFfmpeg } from "./run.ts";

/** Le montage coupe chaque plan à sa durée : l'écart attendu est de l'ordre de la seconde. */
export const DURATION_TOLERANCE_SEC = 4;
export const SILENT_GAP_MAX_SEC = 1.5;
/** loudnorm en deux passes tombe à ±0,5 LUFS de la cible ; au-delà de 1,5, quelque chose a mal tourné. */
export const LUFS_TOLERANCE = 1.5;
/** Variation de F0 (voix) : en dessous de 3 demi-tons le film est refusé ; 3–4,9 avertissement ; ≥ 4,9 ok. */
export const PITCH_BLOCK_SEMITONES = 3.0;
export const PITCH_OK_SEMITONES = 4.9;
export const MIN_WIDTH = 1920;
export const MIN_HEIGHT = 1080;
export const REQUIRED_SAMPLE_RATE = 48000;

export type QualityCheck = { id: string; ok: boolean; detail: string };

export type QualityReport = {
  ok: boolean;
  checks: QualityCheck[];
  at?: string;
};

export type QualityInput = {
  durationSec: number;
  expectedDurationSec: number;
  integratedLufs: number | null;
  silentGapsSec: number[];
  shotsPresent: number;
  shotsExpected: number;
  musicBedPresent?: boolean;
  /** Une voix est attendue (le scénario a de la narration) et combien de lignes ont été produites. */
  voiceRequired?: boolean;
  voiceLinesPresent?: number;
  voiceLinesExpected?: number;
  /** Vrais clips vidéo, un par plan (une carte titre ne compte pas). */
  clipsPresent?: number;
  clipsExpected?: number;
  width?: number;
  height?: number;
  sampleRate?: number;
  hasAudio?: boolean;
  /** Avertissements d'assemblage (voix qui déborde son plan, mesure loudnorm illisible…). */
  warnings?: string[];
  /** Étendue de F0 de la voix en demi-tons. `null` = mesure absente (avertissement, pas un blocage). */
  pitchSemitones?: number | null;
};

export function evaluateQuality(input: QualityInput): QualityReport {
  const durationDelta = Math.abs(input.durationSec - input.expectedDurationSec);
  const durationOk = input.durationSec > 0 && durationDelta <= DURATION_TOLERANCE_SEC;
  const loudnessOk =
    input.integratedLufs !== null && Math.abs(input.integratedLufs - TARGET_LUFS) <= LUFS_TOLERANCE;
  const longGaps = input.silentGapsSec.filter((gap) => gap >= SILENT_GAP_MAX_SEC);
  const silenceOk = longGaps.length === 0;
  const shotsOk = input.shotsExpected <= 0 || input.shotsPresent >= input.shotsExpected;

  const checks: QualityCheck[] = [
    {
      id: "duration",
      ok: durationOk,
      detail: `durée ${input.durationSec.toFixed(1)}s (attendu ${input.expectedDurationSec}s ±${DURATION_TOLERANCE_SEC})`,
    },
    {
      id: "loudness",
      ok: loudnessOk,
      detail:
        input.integratedLufs === null
          ? "loudness : mesure absente"
          : `loudness ${input.integratedLufs.toFixed(1)} LUFS (cible ${TARGET_LUFS} ±${LUFS_TOLERANCE})`,
    },
    {
      id: "silence",
      ok: silenceOk,
      detail: silenceOk
        ? "pas de trou de silence"
        : `trous de silence : ${longGaps.map((g) => `${g.toFixed(1)}s`).join(", ")}`,
    },
    {
      id: "shots",
      ok: shotsOk,
      detail: `plans ${input.shotsPresent}/${input.shotsExpected}`,
    },
    {
      id: "music",
      ok: input.musicBedPresent !== false,
      detail:
        input.musicBedPresent === false
          ? "pas de tapis public/music/{mood}.mp3"
          : "tapis présent",
    },
  ];
  if (input.voiceRequired !== undefined) {
    const expected = input.voiceLinesExpected ?? 0;
    const present = input.voiceLinesPresent ?? 0;
    const ok = !input.voiceRequired || (present > 0 && present >= expected);
    checks.push({ id: "voice", ok, detail: input.voiceRequired ? `voix ${present}/${expected} lignes` : "pas de narration attendue" });
  }
  if (input.clipsExpected !== undefined) {
    const present = input.clipsPresent ?? 0;
    checks.push({ id: "clips", ok: input.clipsExpected > 0 && present >= input.clipsExpected, detail: `clips vidéo ${present}/${input.clipsExpected}` });
  }
  if (input.width !== undefined || input.sampleRate !== undefined || input.hasAudio !== undefined) {
    const sizeOk = (input.width ?? 0) >= MIN_WIDTH && (input.height ?? 0) >= MIN_HEIGHT;
    const audioOk = input.hasAudio === true && input.sampleRate === REQUIRED_SAMPLE_RATE;
    checks.push({
      id: "format",
      ok: sizeOk && audioOk,
      detail: `${input.width ?? "?"}x${input.height ?? "?"} (min ${MIN_WIDTH}x${MIN_HEIGHT}), audio ${input.hasAudio ? `${input.sampleRate ?? "?"} Hz` : "absent"} (attendu ${REQUIRED_SAMPLE_RATE})`,
    });
  }
  if (input.warnings !== undefined) {
    checks.push({
      id: "assemblage",
      ok: input.warnings.length === 0,
      detail: input.warnings.length ? input.warnings.join(" ; ") : "assemblage sans avertissement",
    });
  }
  const pitch = evaluatePitch(input.pitchSemitones);
  if (pitch) checks.push({ id: "pitch", ok: pitch.ok, detail: pitch.detail });
  return { ok: checks.every((check) => check.ok), checks, at: new Date().toISOString() };
}

export function pitchRangeSemitones(hz: number[]): number | null {
  const voiced = hz.filter((f) => f >= 70 && f <= 400);
  if (voiced.length < 8) return null;
  const sorted = [...voiced].sort((a, b) => a - b);
  const lo = sorted[Math.floor(sorted.length * 0.1)];
  const hi = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.9))];
  if (!(lo > 0) || hi <= lo) return null;
  return 12 * Math.log2(hi / lo);
}

export function evaluatePitch(semitones: number | null | undefined): { ok: boolean; warn: boolean; detail: string } | null {
  if (semitones === undefined) return null;
  if (semitones === null || !Number.isFinite(semitones)) {
    return { ok: true, warn: true, detail: "variation de hauteur : mesure absente" };
  }
  if (semitones < PITCH_BLOCK_SEMITONES) {
    return {
      ok: false,
      warn: false,
      detail: `variation de hauteur ${semitones.toFixed(1)} demi-tons (seuil ${PITCH_BLOCK_SEMITONES})`,
    };
  }
  if (semitones < PITCH_OK_SEMITONES) {
    return {
      ok: true,
      warn: true,
      detail: `variation de hauteur ${semitones.toFixed(1)} demi-tons (avertissement, cible ≥ ${PITCH_OK_SEMITONES})`,
    };
  }
  return { ok: true, warn: false, detail: `variation de hauteur ${semitones.toFixed(1)} demi-tons` };
}

export function parseSilenceDurations(log: string): number[] {
  const gaps: number[] = [];
  const re = /silence_duration:\s*([\d.]+)/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(log))) {
    gaps.push(Number(match[1]));
  }
  return gaps.filter((n) => Number.isFinite(n));
}

export function parseLoudnormJson(stderr: string): number | null {
  const start = stderr.lastIndexOf("{");
  const end = stderr.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const json = JSON.parse(stderr.slice(start, end + 1)) as { input_i?: string | number };
    const n = Number(json.input_i);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

export function qualityReportPath(orderId: string): string {
  return path.join(writableDataDir(), "films", orderId, "quality.json");
}

export async function writeQualityReport(orderId: string, report: QualityReport): Promise<string> {
  const file = qualityReportPath(orderId);
  await writeFile(file, JSON.stringify(report, null, 2));
  return file;
}

export function readQualityReportSync(orderId: string): QualityReport | null {
  const file = qualityReportPath(orderId);
  if (!existsSync(file)) return null;
  try {
    return JSON.parse(readFileSync(file, "utf8")) as QualityReport;
  } catch {
    return null;
  }
}

export type StreamInfo = { width?: number; height?: number; sampleRate?: number; hasAudio: boolean };

/** Lit la taille vidéo et la fréquence audio dans la bannière de « ffmpeg -i » (ffmpeg-static n'embarque pas ffprobe). */
export function parseStreamInfo(banner: string): StreamInfo {
  const video = /Stream #\d+:\d+.*?Video:.*?(\d{2,5})x(\d{2,5})/.exec(banner);
  const audio = /Stream #\d+:\d+.*?Audio:.*?(\d{4,6}) Hz/.exec(banner);
  return {
    width: video ? Number(video[1]) : undefined,
    height: video ? Number(video[2]) : undefined,
    sampleRate: audio ? Number(audio[1]) : undefined,
    hasAudio: Boolean(audio),
  };
}

export async function probeQuality(params: {
  file: string;
  expectedDurationSec: number;
  shotsPresent: number;
  shotsExpected: number;
  musicBedPresent?: boolean;
  voiceRequired?: boolean;
  voiceLinesPresent?: number;
  voiceLinesExpected?: number;
  clipsPresent?: number;
  clipsExpected?: number;
  warnings?: string[];
  voiceFile?: string;
}): Promise<QualityReport> {
  const duration = await runFfmpeg(["-i", params.file, "-f", "null", "-"]);
  const banner = duration.stderr + duration.stdout;
  const durationSec = parseFfmpegDuration(banner);
  const info = parseStreamInfo(banner);
  const silence = await runFfmpeg([
    "-i",
    params.file,
    "-af",
    `silencedetect=noise=-35dB:d=${SILENT_GAP_MAX_SEC}`,
    "-f",
    "null",
    "-",
  ]);
  const loud = await runFfmpeg([
    "-i",
    params.file,
    "-af",
    `loudnorm=I=${TARGET_LUFS}:TP=-1.5:LRA=11:print_format=json`,
    "-f",
    "null",
    "-",
  ]);
  return evaluateQuality({
    durationSec: Number.isFinite(durationSec) ? durationSec : 0,
    expectedDurationSec: params.expectedDurationSec,
    integratedLufs: parseLoudnormJson(loud.stderr + loud.stdout),
    silentGapsSec: parseSilenceDurations(silence.stderr + silence.stdout),
    shotsPresent: params.shotsPresent,
    shotsExpected: params.shotsExpected,
    musicBedPresent: params.musicBedPresent,
    voiceRequired: params.voiceRequired,
    voiceLinesPresent: params.voiceLinesPresent,
    voiceLinesExpected: params.voiceLinesExpected,
    clipsPresent: params.clipsPresent,
    clipsExpected: params.clipsExpected,
    width: info.width,
    height: info.height,
    sampleRate: info.sampleRate,
    hasAudio: info.hasAudio,
    warnings: params.warnings,
    pitchSemitones: params.voiceFile ? await measurePitchSemitones(params.voiceFile) : undefined,
  });
}

export async function measurePitchSemitones(file: string): Promise<number | null> {
  const tmp = `${file}.pitch.s16`;
  const r = await runFfmpeg(["-y", "-i", file, "-ac", "1", "-ar", "16000", "-f", "s16le", tmp]);
  if (!r.ok) return null;
  try {
    const raw = await readFile(tmp);
    const samples = new Float32Array(raw.length / 2);
    for (let i = 0; i < samples.length; i++) samples[i] = raw.readInt16LE(i * 2) / 32768;
    const hz: number[] = [];
    const sr = 16000;
    const frame = 1024;
    const hop = 512;
    for (let start = 0; start + frame < samples.length; start += hop) {
      const f0 = frameF0(samples, sr, start, frame);
      if (f0) hz.push(f0);
    }
    return pitchRangeSemitones(hz);
  } catch {
    return null;
  }
}

function frameF0(samples: Float32Array, sr: number, start: number, size: number): number | null {
  const minLag = Math.floor(sr / 400);
  const maxLag = Math.floor(sr / 70);
  let bestLag = 0;
  let best = 0;
  for (let lag = minLag; lag <= maxLag && lag < size; lag++) {
    let sum = 0;
    for (let i = 0; i < size - lag; i++) sum += samples[start + i] * samples[start + i + lag];
    if (sum > best) {
      best = sum;
      bestLag = lag;
    }
  }
  if (bestLag < minLag || best < 0.15) return null;
  return sr / bestLag;
}

export async function loadQualityReport(orderId: string): Promise<QualityReport | null> {
  try {
    const raw = await readFile(qualityReportPath(orderId), "utf8");
    return JSON.parse(raw) as QualityReport;
  } catch {
    return null;
  }
}
