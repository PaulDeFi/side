import { mkdir } from "node:fs/promises";
import path from "node:path";
import { writableDataDir } from "../storage.ts";
import { assemblyBlockedReason, assemblyRunsHere } from "./ffmpeg.ts";
import { TARGET_LUFS } from "./music.ts";
import { runFfmpeg } from "./run.ts";

export type AssembleInput = {
  orderId: string;
  title: string;
  clips: string[];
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

export function loudnormFilter(): string {
  return `loudnorm=I=${TARGET_LUFS}:TP=-1.5:LRA=11`;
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

export async function assembleFilm(input: AssembleInput): Promise<{
  ok: boolean;
  detail: string;
  file?: string;
}> {
  const blocked = assemblyBlockedReason();
  if (blocked || !assemblyRunsHere()) {
    return { ok: false, detail: blocked || "Assemblage ffmpeg refusé sur cet hôte." };
  }

  const dir = path.join(writableDataDir(), "films", input.orderId);
  await mkdir(dir, { recursive: true });
  const out = path.join(dir, "final.mp4");
  const videoOnly = path.join(dir, "video.mp4");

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
