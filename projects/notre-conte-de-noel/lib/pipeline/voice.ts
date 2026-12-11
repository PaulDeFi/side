import type { Order } from "../orders.ts";

export async function generateVoiceover(order: Order): Promise<{
  ok: boolean;
  detail: string;
  costUsd: number;
  file?: string;
}> {
  if (!process.env.ELEVENLABS_API_KEY) {
    return {
      ok: true,
      detail: `Pas de ELEVENLABS_API_KEY : voix off non générée (narration du scénario de ${order.id}).`,
      costUsd: 0,
    };
  }
  const text = order.scenario?.chapters.map((c) => c.narration).join("\n\n") || "";
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${process.env.ELEVENLABS_VOICE_ID || "default"}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": process.env.ELEVENLABS_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text, model_id: "eleven_multilingual_v2" }),
    },
  );
  if (!res.ok) return { ok: false, detail: `ElevenLabs ${res.status}`, costUsd: 0 };
  return { ok: true, detail: "Voix ElevenLabs", costUsd: 0.15 };
}
