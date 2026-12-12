import { onReadonlyDeploy } from "../storage.ts";

/** 180 s film + encode. Vercel functions: 10 s hobby / 60–300 s pro, 1024–3008 MB. */
export const ASSEMBLE_MAX_DURATION_SEC = 180;
export const ASSEMBLE_HINT_MEMORY_MB = 2048;

/**
 * Assembly runs in `npm run fulfill -- render <id>` (or any Node host with
 * ffmpeg-static), not in the Vercel function. The binary is ~80 MB; concat of
 * nine 720p clips regularly exceeds serverless time and memory. Set
 * ALLOW_VERCEL_ASSEMBLE=1 only for a throwaway debug.
 */
export function assemblyRunsHere(env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.ALLOW_VERCEL_ASSEMBLE === "1") return true;
  if (env.VERCEL) return false;
  return true;
}

export function assemblyBlockedReason(env: NodeJS.ProcessEnv = process.env): string | null {
  if (assemblyRunsHere(env)) return null;
  return onReadonlyDeploy(env)
    ? "L'assemblage ffmpeg ne tourne pas dans la fonction Vercel (timeout, pas de binaire fiable). Lancez : npm run fulfill -- render <id>"
    : "Assemblage ffmpeg indisponible sur cet hôte.";
}

let pathFallbackWarned = false;

export function resetFfmpegBinWarning(): void {
  pathFallbackWarned = false;
}

function warnPathFallback(): void {
  if (pathFallbackWarned) return;
  pathFallbackWarned = true;
  console.warn("[ffmpeg] ffmpeg-static introuvable, repli sur PATH (`ffmpeg`).");
}

export async function ffmpegBin(opts?: { staticBin?: string | null }): Promise<string> {
  if (process.env.FFMPEG_PATH) return process.env.FFMPEG_PATH;
  if (opts && "staticBin" in opts) {
    if (typeof opts.staticBin === "string" && opts.staticBin) return opts.staticBin;
    warnPathFallback();
    return "ffmpeg";
  }
  try {
    const mod = (await import("ffmpeg-static")) as { default?: string | null };
    const resolved = mod.default;
    if (typeof resolved === "string" && resolved) return resolved;
  } catch {
    /* fall through to PATH */
  }
  warnPathFallback();
  return "ffmpeg";
}

export function parseFfmpegDuration(log: string): number {
  const match = log.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
  if (!match) return 0;
  return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]);
}
