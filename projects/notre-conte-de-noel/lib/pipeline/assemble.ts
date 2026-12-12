import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { writableDataDir } from "../storage.ts";
import { assemblyBlockedReason, assemblyRunsHere, parseFfmpegDuration } from "./ffmpeg.ts";
import { TARGET_LUFS } from "./music.ts";
import { runFfmpeg } from "./run.ts";

export type AssemblePlan = { file: string; durationS: number };
export type AssembleVoiceLine = { index: number; file: string };

export type AssembleResult = { ok: boolean; detail: string; file?: string; warnings?: string[]; durationS?: number };

export type AssembleInput = {
  orderId: string;
  title: string;
  clips: string[];
  /** Un clip par plan avec la durée du plan : le film dure exactement la somme, quelle que soit la durée de la voix. */
  plans?: AssemblePlan[];
  /** Voix par plan (index = position du plan). Sans ça, voicePath est posé tel quel dès 0 s. */
  voiceLines?: AssembleVoiceLine[];
  voicePath?: string;
  voicePaths?: string[];
  musicPath?: string;
  brand: string;
  durationSec?: number;
};

export { TARGET_LUFS };

/** Ducking : la musique baisse sous la voix, puis loudnorm ~-16 LUFS. */
export function duckingFilterComplex(): string {
  return [
    "[1:a]asplit=2[voice][sc]",
    "[2:a]volume=0.42[mus]",
    "[mus][sc]sidechaincompress=threshold=0.05:ratio=8:attack=40:release=300:makeup=2[ducked]",
    "[voice][ducked]amix=inputs=2:duration=longest:dropout_transition=2[mix]",
    `[mix]loudnorm=I=${TARGET_LUFS}:TP=-1.5:LRA=11[a]`,
  ].join(";");
}

/** loudnorm : une passe sans mesure (contrôle qualité), deux passes avec la mesure (assemblage), toujours ramené à 48 kHz. */
export function loudnormFilter(measured?: LoudnormMeasure): string {
  const base = `loudnorm=I=${TARGET_LUFS}:TP=-1.5:LRA=11`;
  if (!measured) return base;
  return [
    base,
    "measured_I=" + measured.input_i,
    "measured_TP=" + measured.input_tp,
    "measured_LRA=" + measured.input_lra,
    "measured_thresh=" + measured.input_thresh,
    "offset=" + measured.target_offset,
    "linear=true",
  ].join(":") + ",aresample=" + SAMPLE_RATE;
}

/** Un seul graphe pour 1..n plans : chaque clip est un input, jamais clips[0] tout seul. */
export function concatFilterGraph(clipCount: number): string {
  const n = Math.max(1, clipCount);
  const scaled = Array.from(
    { length: n },
    (_, i) =>
      `[${i}:v]scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,setsar=1[v${i}]`,
  ).join(";");
  const concat = Array.from({ length: n }, (_, i) => `[v${i}]`).join("") + `concat=n=${n}:v=1:a=0[v]`;
  return `${scaled};${concat}`;
}

export function concatArgs(clips: string[], out: string): string[] {
  const args = ["-y"];
  for (const clip of clips) args.push("-i", clip);
  args.push("-filter_complex", concatFilterGraph(clips.length), "-map", "[v]", "-c:v", "libx264", "-pix_fmt", "yuv420p", out);
  return args;
}

export const OUTPUT_WIDTH = Number(process.env.FILM_WIDTH) || 1920;
export const OUTPUT_HEIGHT = Number(process.env.FILM_HEIGHT) || 1080;
export const OUTPUT_FPS = 24;
export const SAMPLE_RATE = 48000;
/** Silence avant la première syllabe d'un plan, et fin de film sans voix (musique seule). */
export const VOICE_LEAD_S = 0.35;
export const VOICE_GAP_S = 0.2;
export const END_TAIL_S = 1.0;
export const MAX_TEMPO = 1.12;
export const MUSIC_BED_VOLUME = 0.42;
export const MUSIC_XFADE_S = 1.5;
export const MUSIC_FADE_IN_S = 1.5;
export const MUSIC_FADE_OUT_S = 3;

export type LoudnormMeasure = { input_i: number; input_tp: number; input_lra: number; input_thresh: number; target_offset: number };

/** Ducking : la musique baisse sous la voix. Entrées : [voice] (voix calée sur la durée du film) et [mus] (musique prête). Sortie : [mix]. */
export function plansDuckingFilter(): string {
  return [
    "[voice]asplit=2[vo][sc]",
    "[mus][sc]sidechaincompress=threshold=0.05:ratio=8:attack=40:release=300:makeup=2[ducked]",
    "[vo][ducked]amix=inputs=2:normalize=0:duration=first:dropout_transition=0[mix]",
  ].join(";");
}

export type VoicePlacement = { index: number; startS: number; durationS: number; tempo: number; overflow: boolean };

/** Place chaque ligne de voix au début de son plan ; accélère légèrement (≤ 12 %) si elle déborde sur la ligne suivante. */
export function planVoicePlacement(planDurations: number[], lines: { index: number; durationS: number }[]): VoicePlacement[] {
  const starts: number[] = [];
  let acc = 0;
  for (const d of planDurations) {
    starts.push(acc);
    acc += d;
  }
  const total = acc;
  const sorted = [...lines].filter((l) => l.index >= 0 && l.index < planDurations.length).sort((a, b) => a.index - b.index);
  return sorted.map((line, k) => {
    const startS = starts[line.index] + VOICE_LEAD_S;
    const next = sorted[k + 1];
    const limit = next ? starts[next.index] + VOICE_LEAD_S - VOICE_GAP_S : total - END_TAIL_S;
    const window = Math.max(0.5, limit - startS);
    const tempo = line.durationS > window ? Math.min(MAX_TEMPO, line.durationS / window) : 1;
    const effective = line.durationS / tempo;
    return { index: line.index, startS, durationS: effective, tempo, overflow: effective > window + 0.02 };
  });
}

export function videoPlanFilter(durations: number[]): string {
  const vf = (i: number, d: number) =>
    ("[" + i + ":v]fps=" + OUTPUT_FPS + ",scale=" + OUTPUT_WIDTH + ":" + OUTPUT_HEIGHT + ":force_original_aspect_ratio=decrease:flags=lanczos," +
    "pad=" + OUTPUT_WIDTH + ":" + OUTPUT_HEIGHT + ":(ow-iw)/2:(oh-ih)/2,setsar=1,tpad=stop_mode=clone:stop_duration=3,trim=duration=" + d.toFixed(3) + ",setpts=PTS-STARTPTS[v" + i + "]");
  const parts = durations.map((d, i) => vf(i, d));
  parts.push(durations.map((_, i) => "[v" + i + "]").join("") + "concat=n=" + durations.length + ":v=1:a=0[v]");
  return parts.join(";");
}

/** Boucle un tapis avec fondus croisés entre répétitions, fondu d'entrée et de sortie. Sans stream_loop (coupure sèche). */
export function musicLoopFilter(params: {
  input: number;
  bedDurationS: number;
  totalS: number;
  xfadeS?: number;
  volume?: number;
}): string {
  const xfade = params.xfadeS ?? MUSIC_XFADE_S;
  const volume = params.volume ?? MUSIC_BED_VOLUME;
  const totalS = params.totalS;
  const fadeOutStart = Math.max(0, totalS - MUSIC_FADE_OUT_S).toFixed(3);
  const fmt = "aresample=" + SAMPLE_RATE + ",aformat=sample_fmts=fltp:channel_layouts=stereo";
  const tail =
    "atrim=0:" +
    totalS.toFixed(3) +
    ",afade=t=in:d=" +
    MUSIC_FADE_IN_S +
    ",afade=t=out:st=" +
    fadeOutStart +
    ":d=" +
    MUSIC_FADE_OUT_S +
    ",volume=" +
    volume +
    "[mus]";
  const src = "[" + params.input + ":a]" + fmt;
  const bed = params.bedDurationS;
  const piece = bed - xfade;
  if (!(piece > 0.5) || bed >= totalS) {
    return src + ",apad=whole_dur=" + totalS.toFixed(3) + "," + tail;
  }
  const loops = Math.max(1, Math.ceil((totalS + xfade) / piece));
  if (loops === 1) return src + "," + tail;
  const splits = Array.from({ length: loops }, (_, i) => "[m" + i + "]").join("");
  const parts = [src + ",asplit=" + loops + splits];
  for (let i = 0; i < loops; i++) {
    parts.push("[m" + i + "]atrim=0:" + piece.toFixed(3) + ",asetpts=PTS-STARTPTS[s" + i + "]");
  }
  let prev = "s0";
  for (let i = 1; i < loops; i++) {
    const out = i === loops - 1 ? "looped" : "c" + i;
    parts.push("[" + prev + "][s" + i + "]acrossfade=d=" + xfade + ":c1=tri:c2=tri[" + out + "]");
    prev = out;
  }
  parts.push("[looped]" + tail);
  return parts.join(";");
}

export function audioMixFilter(params: {
  placements: (VoicePlacement & { input: number })[];
  musicInput?: number;
  totalS: number;
  musicDurationS?: number;
}): string {
  const { placements, musicInput, totalS } = params;
  const fmt = "aresample=" + SAMPLE_RATE + ",aformat=sample_fmts=fltp:channel_layouts=stereo";
  const parts: string[] = [];
  placements.forEach((p, k) => {
    const delay = Math.round(p.startS * 1000);
    const tempo = p.tempo > 1.001 ? ",atempo=" + p.tempo.toFixed(4) : "";
    parts.push("[" + p.input + ":a]" + fmt + tempo + ",adelay=" + delay + "|" + delay + "[l" + k + "]");
  });
  const hasVoice = placements.length > 0;
  if (hasVoice) {
    const labels = placements.map((_, k) => "[l" + k + "]").join("");
    const mixed = placements.length > 1 ? labels + "amix=inputs=" + placements.length + ":normalize=0:duration=longest,": labels;
    parts.push((placements.length > 1 ? mixed : labels) + "apad=whole_dur=" + totalS.toFixed(3) + ",atrim=0:" + totalS.toFixed(3) + "[voice]");
  }
  if (musicInput !== undefined) {
    parts.push(
      musicLoopFilter({
        input: musicInput,
        bedDurationS: params.musicDurationS && params.musicDurationS > 0 ? params.musicDurationS : totalS,
        totalS,
      }),
    );
  }
  if (hasVoice && musicInput !== undefined) parts.push(plansDuckingFilter(), "[mix]anull[out]");
  else if (hasVoice) parts.push("[voice]anull[out]");
  else if (musicInput !== undefined) parts.push("[mus]volume=1.19[out]");
  return parts.join(";");
}

export async function probeDuration(file: string): Promise<number> {
  // ffmpeg-static n'embarque pas ffprobe : la durée se lit dans la bannière de « ffmpeg -i ».
  const r = await runFfmpeg(["-i", file]);
  return parseFfmpegDuration(r.stderr + r.stdout);
}

export function parseLoudnormMeasure(text: string): LoudnormMeasure | null {
  const start = text.lastIndexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const j = JSON.parse(text.slice(start, end + 1)) as Record<string, string>;
    const m = {
      input_i: Number(j.input_i),
      input_tp: Number(j.input_tp),
      input_lra: Number(j.input_lra),
      input_thresh: Number(j.input_thresh),
      target_offset: Number(j.target_offset),
    };
    return Object.values(m).every(Number.isFinite) ? m : null;
  } catch {
    return null;
  }
}

/** Montage plan par plan : voix posée plan par plan, musique à la durée exacte du film, loudnorm en deux passes, 48 kHz. */
export async function assemblePlans(input: AssembleInput, dir: string, out: string): Promise<AssembleResult> {
  const warnings: string[] = [];
  const plans: AssemblePlan[] = input.plans?.length
    ? input.plans
    : await Promise.all(input.clips.map(async (file) => ({ file, durationS: await probeDuration(file) })));
  if (plans.some((p) => !(p.durationS > 0))) return { ok: false, detail: "Durée de plan illisible (clip vide ou corrompu)." };
  const durations = plans.map((p) => p.durationS);
  const totalS = durations.reduce((a, b) => a + b, 0);

  // 1. Image : un clip par plan, coupé à la durée du plan (et prolongé si trop court).
  const videoOnly = path.join(dir, "video.mp4");
  const vArgs = ["-y"];
  for (const p of plans) vArgs.push("-i", p.file);
  vArgs.push(
    "-filter_complex", videoPlanFilter(durations), "-map", "[v]",
    "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-an", videoOnly,
  );
  const v = await runFfmpeg(vArgs);
  if (!v.ok) return { ok: false, detail: "image : " + v.detail };

  // 2. Son : voix plan par plan (ou fichier unique si on n'a pas les lignes), musique, ducking.
  const lines = input.voiceLines ?? [];
  const aArgs = ["-y"];
  let inputs = 0;
  const lineDurations = await Promise.all(lines.map((l) => probeDuration(l.file)));
  let placements: (VoicePlacement & { input: number })[] = [];
  if (lines.length) {
    const measured = lines.map((l, k) => ({ index: l.index, durationS: lineDurations[k] }));
    const placed = planVoicePlacement(durations, measured);
    for (const p of placed) {
      const file = lines.find((l) => l.index === p.index)?.file as string;
      aArgs.push("-i", file);
      placements.push({ ...p, input: inputs++ });
      if (p.overflow) warnings.push("voix du plan " + (p.index + 1) + " trop longue pour son plan (" + (p.durationS).toFixed(1) + " s, tempo " + p.tempo.toFixed(2) + ")");
    }
  } else if (input.voicePath) {
    const d = await probeDuration(input.voicePath);
    aArgs.push("-i", input.voicePath);
    placements = [{ index: 0, startS: VOICE_LEAD_S, durationS: d, tempo: 1, overflow: d > totalS - END_TAIL_S, input: inputs++ }];
    if (d > totalS - END_TAIL_S) warnings.push("voix unique de " + d.toFixed(1) + " s pour un film de " + totalS.toFixed(1) + " s");
  }
  let musicInput: number | undefined;
  let musicDurationS: number | undefined;
  if (input.musicPath) {
    aArgs.push("-i", input.musicPath);
    musicInput = inputs++;
    musicDurationS = await probeDuration(input.musicPath);
  }
  if (!placements.length && musicInput === undefined) {
    const copied = await runFfmpeg(["-y", "-i", videoOnly, "-c", "copy", out]);
    return { ok: copied.ok, detail: copied.ok ? "image seule, aucun son" : copied.detail, file: copied.ok ? out : undefined, warnings, durationS: totalS };
  }
  const mixWav = path.join(dir, "audio-mix.wav");
  aArgs.push(
    "-filter_complex", audioMixFilter({ placements, musicInput, totalS, musicDurationS }),
    "-map", "[out]", "-ac", "2", "-ar", String(SAMPLE_RATE), "-t", totalS.toFixed(3), "-c:a", "pcm_s16le", mixWav,
  );
  const a = await runFfmpeg(aArgs);
  if (!a.ok) return { ok: false, detail: "son : " + a.detail };

  // 3. Loudnorm en deux passes, puis assemblage image + son sans tronquer.
  const pass1 = await runFfmpeg(["-i", mixWav, "-af", loudnormFilter() + ":print_format=json", "-f", "null", "-"]);
  const measure = parseLoudnormMeasure(pass1.stderr + pass1.stdout);
  if (!measure) warnings.push("loudnorm : mesure illisible, normalisation en une passe");
  const final = await runFfmpeg([
    "-y", "-i", videoOnly, "-i", mixWav,
    "-af", measure ? loudnormFilter(measure) : loudnormFilter() + ",aresample=" + SAMPLE_RATE,
    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", String(SAMPLE_RATE),
    "-t", totalS.toFixed(3), "-movflags", "+faststart", out,
  ]);
  if (!final.ok) return { ok: false, detail: "assemblage : " + final.detail };
  await writeFile(path.join(dir, "assemble.json"), JSON.stringify({ totalS, placements, warnings, measure }, null, 2));
  return {
    ok: true,
    detail: (plans.length + " plans, " + totalS.toFixed(1) + " s, " + OUTPUT_WIDTH + "x" + OUTPUT_HEIGHT + ", voix " + placements.length + " lignes, " + (musicInput !== undefined ? "musique + ducking" : "sans musique") + ", " + TARGET_LUFS + " LUFS"),
    file: out,
    warnings,
    durationS: totalS,
  };
}


async function titleCard(out: string, input: AssembleInput) {
  const title = input.title.replace(/[:\\]/g, " ");
  const seconds = Math.max(6, input.durationSec ?? 6);
  return runFfmpeg([
    "-y",
    "-f",
    "lavfi",
    "-i",
    `color=c=0x1C2740:s=1280x720:d=${seconds}`,
    "-vf",
    `drawtext=text='${input.brand}':fontcolor=0xC4A35A:fontsize=28:x=(w-text_w)/2:y=80,drawtext=text='${title}':fontcolor=white:fontsize=36:x=(w-text_w)/2:y=(h-text_h)/2,drawtext=text='Film genere par IA — en attente des clips':fontcolor=0xF6EBD8:fontsize=20:x=(w-text_w)/2:y=h-90`,
    "-t",
    String(seconds),
    out,
  ]);
}

async function concatClips(clips: string[], out: string) {
  return runFfmpeg(concatArgs(clips, out));
}

async function concatAudio(files: string[], out: string) {
  if (files.length === 1) return runFfmpeg(["-y", "-i", files[0], "-c", "copy", out]);
  const args = ["-y"];
  for (const file of files) args.push("-i", file);
  const n = files.length;
  const concat = Array.from({ length: n }, (_, i) => `[${i}:a]`).join("") + `concat=n=${n}:v=0:a=1[a]`;
  args.push("-filter_complex", concat, "-map", "[a]", out);
  return runFfmpeg(args);
}

async function mixAudio(params: {
  video: string;
  voicePath?: string;
  musicPath?: string;
  out: string;
}) {
  const { video, voicePath, musicPath, out } = params;
  if (voicePath && musicPath) {
    return runFfmpeg([
      "-y",
      "-i",
      video,
      "-i",
      voicePath,
      "-stream_loop",
      "-1",
      "-i",
      musicPath,
      "-filter_complex",
      duckingFilterComplex(),
      "-map",
      "0:v",
      "-map",
      "[a]",
      "-c:v",
      "copy",
      "-shortest",
      out,
    ]);
  }
  if (voicePath) {
    return runFfmpeg([
      "-y",
      "-i",
      video,
      "-i",
      voicePath,
      "-filter_complex",
      `[1:a]${loudnormFilter()}[a]`,
      "-map",
      "0:v",
      "-map",
      "[a]",
      "-c:v",
      "copy",
      "-shortest",
      out,
    ]);
  }
  if (musicPath) {
    return runFfmpeg([
      "-y",
      "-i",
      video,
      "-stream_loop",
      "-1",
      "-i",
      musicPath,
      "-filter_complex",
      `[1:a]volume=0.5,${loudnormFilter()}[a]`,
      "-map",
      "0:v",
      "-map",
      "[a]",
      "-c:v",
      "copy",
      "-shortest",
      out,
    ]);
  }
  return runFfmpeg(["-y", "-i", video, "-c", "copy", out]);
}

export async function assembleFilm(input: AssembleInput): Promise<AssembleResult> {
  const blocked = assemblyBlockedReason();
  if (blocked || !assemblyRunsHere()) {
    return { ok: false, detail: blocked || "Assemblage ffmpeg refusé sur cet hôte." };
  }

  const dir = path.join(writableDataDir(), "films", input.orderId);
  await mkdir(dir, { recursive: true });
  const out = path.join(dir, "final.mp4");
  const videoOnly = path.join(dir, "video.mp4");

  if (input.plans?.length) {
    return assemblePlans(input, dir, out);
  }

  let voicePath = input.voicePath;
  if (!voicePath && input.voicePaths?.length) {
    const joined = path.join(dir, "voice.mp3");
    const cat = await concatAudio(input.voicePaths, joined);
    if (cat.ok) voicePath = joined;
  }

  if (input.clips.length === 0) {
    const drawn = await titleCard(out, input);
    if (!drawn.ok) return { ok: false, detail: drawn.detail };
    if (!voicePath && !input.musicPath) {
      return { ok: true, detail: `${drawn.detail} (carte titre, pas encore de clips)`, file: out };
    }
    const mixed = await mixAudio({
      video: out,
      voicePath,
      musicPath: input.musicPath,
      out: path.join(dir, "final-mixed.mp4"),
    });
    if (!mixed.ok) return { ok: drawn.ok, detail: `${drawn.detail} ; mix ${mixed.detail}`, file: out };
    const copied = await runFfmpeg(["-y", "-i", path.join(dir, "final-mixed.mp4"), "-c", "copy", out]);
    return {
      ok: copied.ok,
      detail: `${drawn.detail} ; ${mixed.detail} (ducking + ${TARGET_LUFS} LUFS)`,
      file: copied.ok ? out : undefined,
    };
  }

  const concat = await concatClips(input.clips, videoOnly);
  if (!concat.ok) return { ok: false, detail: concat.detail };
  const mixed = await mixAudio({
    video: videoOnly,
    voicePath,
    musicPath: input.musicPath,
    out,
  });
  return {
    ok: mixed.ok,
    detail: mixed.ok
      ? `${mixed.detail} (${input.clips.length} plans concaténés, ducking + ${TARGET_LUFS} LUFS)`
      : mixed.detail,
    file: mixed.ok ? out : undefined,
  };
}
