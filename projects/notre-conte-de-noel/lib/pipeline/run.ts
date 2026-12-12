import { spawn } from "node:child_process";
import { ffmpegBin } from "./ffmpeg.ts";

export type CommandResult = {
  ok: boolean;
  detail: string;
  stdout: string;
  stderr: string;
};

export async function runFfmpeg(args: string[]): Promise<CommandResult> {
  const bin = await ffmpegBin();
  return runCommand(bin, args);
}

export function runCommand(cmd: string, args: string[]): Promise<CommandResult> {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => {
      stdout += String(chunk);
    });
    child.stderr.on("data", (chunk) => {
      stderr += String(chunk);
    });
    child.on("error", (error) => resolve({ ok: false, detail: error.message, stdout, stderr }));
    child.on("close", (code) => {
      resolve({
        ok: code === 0,
        detail: code === 0 ? `${cmd} ok` : (stderr || stdout).slice(0, 800) || `${cmd} exit ${code}`,
        stdout,
        stderr,
      });
    });
  });
}
