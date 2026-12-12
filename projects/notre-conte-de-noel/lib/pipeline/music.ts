import { mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import type { MoodId } from "../funnel.ts";
import type { Order } from "../orders.ts";
import { DURATIONS } from "../pricing.ts";
import { writableDataDir } from "../storage.ts";
import { allowPaidPipeline, PROVIDERS } from "./providers.ts";

export const TARGET_LUFS = -16;

export const MOOD_BEDS: Record<MoodId | "default", { id: string; prompt: string; freq: number }> = {
  romantique: {
    id: "romantique",
    prompt: "Soft Christmas piano and warm strings, tender, instrumental, no vocals, private film score.",
    freq: 220,
  },
  drole: {
    id: "drole",
    prompt: "Playful pizzicato and light bells, warm humour, instrumental, no vocals.",
    freq: 330,
  },
  aventure: {
    id: "aventure",
    prompt: "Gentle winter adventure, low strings and woodwinds, instrumental, no vocals.",
    freq: 146,
  },
  douce: {
    id: "douce",
    prompt: "Lullaby music box and soft pad, very quiet, instrumental, no vocals.",
    freq: 174,
  },
  default: {
    id: "romantique",
    prompt: "Soft Christmas piano and warm strings, tender, instrumental, no vocals.",
    freq: 220,
  },
};

export function moodBed(mood: MoodId | null | undefined) {
  return (mood && MOOD_BEDS[mood]) || MOOD_BEDS.default;
}

/** WAV PCM 16 bit mono — tapis de secours, original, pas une piste tierce. */
export function sineWav(seconds: number, freq = 220, sampleRate = 22050, amplitude = 0.06): Buffer {
  const n = Math.max(1, Math.floor(seconds * sampleRate));
  const dataSize = n * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const sample = Math.sin(2 * Math.PI * freq * t) * amplitude * (0.85 + 0.15 * Math.sin(2 * Math.PI * 0.25 * t));
    buf.writeInt16LE(Math.round(sample * 32767), 44 + i * 2);
  }
  return buf;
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
  const seconds = DURATIONS[order.duration].seconds;

  const wantPaid =
    allowPaidPipeline() &&
    PROVIDERS.music === "elevenlabs" &&
    Boolean(process.env.ELEVENLABS_API_KEY) &&
    process.env.ELEVENLABS_MUSIC !== "0";

  if (wantPaid) {
    const dest = path.join(dir, "music.mp3");
    try {
      const made = await tryElevenLabsMusic(order, dest, opts?.fetchImpl ?? fetch);
      if (made.ok) {
        return {
          ok: true,
          detail: `Musique ElevenLabs (${bed.id}), ducking + loudnorm ${TARGET_LUFS} LUFS à l'assemblage`,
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
      detail: `Tapis ${bed.id} (fichier public/music), ducking + loudnorm ${TARGET_LUFS} LUFS à l'assemblage`,
      costUsd: 0,
      file: licensed,
    };
  }

  const dest = path.join(dir, "music.wav");
  await writeFile(dest, sineWav(Math.min(12, Math.max(6, seconds / 10)), bed.freq));
  return {
    ok: true,
    detail: `Tapis ${bed.id} généré (secours royalty-free), ducking + loudnorm ${TARGET_LUFS} LUFS à l'assemblage${order.extras.song ? ", extra chanson en attente" : ""}`,
    costUsd: 0,
    file: dest,
  };
}
