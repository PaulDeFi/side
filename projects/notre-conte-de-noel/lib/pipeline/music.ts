import { mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import type { MoodId } from "../funnel.ts";
import type { Order } from "../orders.ts";
import { DURATIONS } from "../pricing.ts";
import { writableDataDir } from "../storage.ts";
import { allowPaidPipeline } from "./providers.ts";

export const TARGET_LUFS = -16;

export const MOOD_BEDS: Record<MoodId | "default", { id: string; prompt: string }> = {
  romantique: { id: "romantique", prompt: "Soft Christmas waltz, tender, instrumental." },
  drole: { id: "drole", prompt: "Playful carol, warm humour, instrumental." },
  aventure: { id: "aventure", prompt: "Winter adventure, orchestral, instrumental." },
  douce: { id: "douce", prompt: "Lullaby music box, very quiet, instrumental." },
  default: { id: "romantique", prompt: "Soft Christmas waltz, tender, instrumental." },
};

export function moodBed(mood: MoodId | null | undefined) {
  return (mood && MOOD_BEDS[mood]) || MOOD_BEDS.default;
}

/** ElevenLabs Music is opt-in only — terms may exclude films we sell. */
export function elevenLabsMusicEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.ELEVENLABS_MUSIC === "1" || env.ELEVENLABS_MUSIC === "true";
}

export function licensedBedPath(mood: MoodId | null | undefined, cwd = process.cwd()): string | undefined {
  const id = moodBed(mood).id;
  const dir = path.join(cwd, "public", "music");
  for (const name of [`${id}.mp3`, `${id}.wav`, `${id}.m4a`]) {
    const full = path.join(dir, name);
    if (existsSync(full)) return full;
  }
  return undefined;
}

export function musicPrompt(order: Order): string {
  const bed = moodBed(order.draft.mood);
  const seconds = DURATIONS[order.duration].seconds;
  return `${bed.prompt} Duration about ${seconds} seconds. No lyrics. Christmas warmth.`;
}

async function tryElevenLabsMusic(
  order: Order,
  dest: string,
  fetchImpl: typeof fetch,
): Promise<{ ok: true; file: string } | { ok: false; detail: string }> {
  const seconds = DURATIONS[order.duration].seconds;
  const res = await fetchImpl("https://api.elevenlabs.io/v1/music", {
    method: "POST",
    headers: {
      "xi-api-key": process.env.ELEVENLABS_API_KEY as string,
      "Content-Type": "application/json",
      Accept: "audio/mpeg",
    },
    body: JSON.stringify({
      prompt: musicPrompt(order),
      music_length_ms: seconds * 1000,
      force_instrumental: true,
    }),
  });
  if (!res.ok) return { ok: false, detail: `ElevenLabs music ${res.status}` };
  await writeFile(dest, Buffer.from(await res.arrayBuffer()));
  return { ok: true, file: dest };
}

export async function generateMusic(
  order: Order,
  opts?: { fetchImpl?: typeof fetch },
): Promise<{
  ok: boolean;
  detail: string;
  costUsd: number;
  file?: string;
}> {
  const dir = path.join(writableDataDir(), "films", order.id);
  await mkdir(dir, { recursive: true });
  const bed = moodBed(order.draft.mood);

  const wantPaid =
    elevenLabsMusicEnabled() &&
    allowPaidPipeline() &&
    Boolean(process.env.ELEVENLABS_API_KEY);

  if (wantPaid) {
    const dest = path.join(dir, "music.mp3");
    try {
      const made = await tryElevenLabsMusic(order, dest, opts?.fetchImpl ?? fetch);
      if (made.ok) {
        return {
          ok: true,
          detail: `Musique ElevenLabs (${bed.id}, opt-in ELEVENLABS_MUSIC), ducking + loudnorm ${TARGET_LUFS} LUFS à l'assemblage`,
          costUsd: 0.3,
          file: made.file,
        };
      }
      console.error("[music]", made.detail);
    } catch (error) {
      console.error("[music] ElevenLabs", error);
    }
  }

  const licensed = licensedBedPath(order.draft.mood);
  if (licensed) {
    return {
      ok: true,
      detail: `Tapis ${bed.id} (public/music), ducking + loudnorm ${TARGET_LUFS} LUFS à l'assemblage`,
      costUsd: 0,
      file: licensed,
    };
  }

  return {
    ok: false,
    detail: `Pas de tapis public/music/${bed.id}.mp3 : QA refusée (pas de sine, pas d'ElevenLabs Music par défaut).`,
    costUsd: 0,
  };
}
