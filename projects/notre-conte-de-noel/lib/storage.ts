import { mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

/** Vercel / Lambda : le cwd est en lecture seule. Écrire dans /tmp. */
export function onReadonlyDeploy(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.VERCEL || env.AWS_LAMBDA_FUNCTION_NAME || env.NCDN_READONLY_FS);
}

export function supabaseConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY);
}

export function writableDataDir(env: NodeJS.ProcessEnv = process.env): string {
  if (env.DATA_DIR) return env.DATA_DIR;
  if (onReadonlyDeploy(env)) return path.join(tmpdir(), "ncdn-data");
  return path.join(process.cwd(), ".data");
}

let warnedMissingSupabase = false;

export function warnIfNoSupabase(context: string, env: NodeJS.ProcessEnv = process.env): void {
  if (supabaseConfigured(env)) return;
  if (env.NODE_ENV !== "production") return;
  if (warnedMissingSupabase) return;
  warnedMissingSupabase = true;
  console.warn(
    `[ncdn] Supabase n'est pas configuré (${context}). Fallback disque : ${writableDataDir(env)}. Ajoutez SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sur Vercel. Les fichiers /tmp ne survivent pas au cold start.`,
  );
}

export async function ensureDataDir(subdir = ""): Promise<string> {
  warnIfNoSupabase(subdir || "data");
  const dir = subdir ? path.join(writableDataDir(), subdir) : writableDataDir();
  await mkdir(dir, { recursive: true });
  return dir;
}

export function resetSupabaseWarning(): void {
  warnedMissingSupabase = false;
}
