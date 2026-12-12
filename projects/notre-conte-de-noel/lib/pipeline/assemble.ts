import { mkdir } from "node:fs/promises";
import path from "node:path";
import { writableDataDir } from "../storage.ts";
import { TARGET_LUFS } from "./music.ts";
import { runCommand } from "./run.ts";

export type AssembleInput = {
  orderId: string;
  title: string;
  clips: string[];
  voicePath?: string;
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

function run(cmd: string, args: string[]) {
  return runCommand(cmd, args);
}

async function titleCard(out: string, input: AssembleInput): Promise<{ ok: boolean; detail: string }> {
  const title = input.title.replace(/[:\\]/g, " ");
  const seconds = Math.max(6, input.durationSec ?? 6);
  return run("ffmpeg", [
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

async function concatClips(clips: string[], out: string): Promise<{ ok: boolean; detail: string }> {
  if (clips.length === 1) {
    return run("ffmpeg", ["-y", "-i", clips[0], "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", out]);
  }
  const n = clips.length;
  const args: string[] = ["-y"];
  for (const clip of clips) args.push("-i", clip);
  const scaled = clips.map((_, i) => `[${i}:v]scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,setsar=1[v${i}]`).join(";");
  const concat = clips.map((_, i) => `[v${i}]`).join("") + `concat=n=${n}:v=1:a=0[v]`;
  args.push("-filter_complex", `${scaled};${concat}`, "-map", "[v]", "-c:v", "libx264", "-pix_fmt", "yuv420p", out);
  return run("ffmpeg", args);
}

async function mixAudio(params: {
  video: string;
  voicePath?: string;
  musicPath?: string;
  out: string;
}): Promise<{ ok: boolean; detail: string }> {
  const { video, voicePath, musicPath, out } = params;
  if (voicePath && musicPath) {
    return run("ffmpeg", [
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
    return run("ffmpeg", [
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
    return run("ffmpeg", [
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
  return run("ffmpeg", ["-y", "-i", video, "-c", "copy", out]);
}

export async function assembleFilm(input: AssembleInput): Promise<{
  ok: boolean;
  detail: string;
  file?: string;
}> {
  const dir = path.join(writableDataDir(), "films", input.orderId);
  await mkdir(dir, { recursive: true });
  const out = path.join(dir, "final.mp4");
  const videoOnly = path.join(dir, "video.mp4");

  if (input.clips.length === 0) {
    const drawn = await titleCard(out, input);
    if (!drawn.ok) return { ok: false, detail: drawn.detail };
    if (!input.voicePath && !input.musicPath) {
      return { ok: true, detail: `${drawn.detail} (carte titre, pas encore de clips)`, file: out };
    }
    const mixed = await mixAudio({
      video: out,
      voicePath: input.voicePath,
      musicPath: input.musicPath,
      out: path.join(dir, "final-mixed.mp4"),
    });
    if (!mixed.ok) return { ok: drawn.ok, detail: `${drawn.detail} ; mix ${mixed.detail}`, file: out };
    const copied = await run("ffmpeg", ["-y", "-i", path.join(dir, "final-mixed.mp4"), "-c", "copy", out]);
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
    voicePath: input.voicePath,
    musicPath: input.musicPath,
    out,
  });
  return {
    ok: mixed.ok,
    detail: mixed.ok ? `${mixed.detail} (ducking + ${TARGET_LUFS} LUFS)` : mixed.detail,
    file: mixed.ok ? out : undefined,
  };
}
