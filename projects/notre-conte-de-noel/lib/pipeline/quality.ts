import { existsSync, readFileSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { writableDataDir } from "../storage.ts";
import { parseFfmpegDuration } from "./ffmpeg.ts";
import { TARGET_LUFS } from "./music.ts";
import { runFfmpeg } from "./run.ts";

export const DURATION_TOLERANCE_SEC = 12;
export const SILENT_GAP_MAX_SEC = 1.5;
export const LUFS_TOLERANCE = 3;

export type QualityCheck = { id: string; ok: boolean; detail: string };

export type QualityReport = {
  ok: boolean;
  checks: QualityCheck[];
};

export type QualityInput = {
  durationSec: number;
  expectedDurationSec: number;
  integratedLufs: number | null;
  silentGapsSec: number[];
  shotsPresent: number;
  shotsExpected: number;
  musicBedPresent?: boolean;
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
  return { ok: checks.every((check) => check.ok), checks };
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

export async function probeQuality(params: {
  file: string;
  expectedDurationSec: number;
  shotsPresent: number;
  shotsExpected: number;
  musicBedPresent?: boolean;
}): Promise<QualityReport> {
  const duration = await runFfmpeg(["-i", params.file, "-f", "null", "-"]);
  const durationSec = parseFfmpegDuration(duration.stderr + duration.stdout);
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
  });
}

export async function loadQualityReport(orderId: string): Promise<QualityReport | null> {
  try {
    const raw = await readFile(qualityReportPath(orderId), "utf8");
    return JSON.parse(raw) as QualityReport;
  } catch {
    return null;
  }
}
