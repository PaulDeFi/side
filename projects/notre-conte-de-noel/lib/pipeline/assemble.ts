import { mkdir } from "node:fs/promises";
import path from "node:path";
import { writableDataDir } from "../storage.ts";
import { spawn } from "node:child_process";

export type AssembleInput = {
  orderId: string;
  title: string;
  clips: string[];
  voicePath?: string;
  musicPath?: string;
  brand: string;
};

function run(cmd: string, args: string[]): Promise<{ ok: boolean; detail: string }> {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    let err = "";
    child.stderr.on("data", (d) => {
      err += String(d);
    });
    child.on("error", (e) => resolve({ ok: false, detail: e.message }));
    child.on("close", (code) => {
      resolve({
        ok: code === 0,
        detail: code === 0 ? "ffmpeg ok" : err.slice(0, 500) || `ffmpeg exit ${code}`,
      });
    });
  });
}

export async function assembleFilm(input: AssembleInput): Promise<{
  ok: boolean;
  detail: string;
  file?: string;
}> {
  const dir = path.join(writableDataDir(), "films", input.orderId);
  await mkdir(dir, { recursive: true });
  const out = path.join(dir, "final.mp4");

  if (input.clips.length === 0) {
    const title = input.title.replace(/[:\\]/g, " ");
    const drawn = await run("ffmpeg", [
      "-y",
      "-f",
      "lavfi",
      "-i",
      "color=c=0x1C2740:s=1280x720:d=6",
      "-vf",
      `drawtext=text='${input.brand}':fontcolor=0xC4A35A:fontsize=28:x=(w-text_w)/2:y=80,drawtext=text='${title}':fontcolor=white:fontsize=36:x=(w-text_w)/2:y=(h-text_h)/2,drawtext=text='Film genere par IA — en attente des clips':fontcolor=0xF6EBD8:fontsize=20:x=(w-text_w)/2:y=h-90`,
      "-t",
      "6",
      out,
    ]);
    return { ok: drawn.ok, detail: `${drawn.detail} (carte titre, pas encore de clips)`, file: drawn.ok ? out : undefined };
  }

  const concat = await run("ffmpeg", ["-y", "-i", input.clips[0], "-c", "copy", out]);
  return { ok: concat.ok, detail: concat.detail, file: concat.ok ? out : undefined };
}
