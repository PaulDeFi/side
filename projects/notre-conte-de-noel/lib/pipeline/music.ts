import type { Order } from "../orders.ts";

export async function generateMusic(order: Order): Promise<{
  ok: boolean;
  detail: string;
  costUsd: number;
  file?: string;
}> {
  if (!process.env.ELEVENLABS_API_KEY) {
    return {
      ok: true,
      detail: `Pas de clé musique : tapis instrumental non généré (${order.id}${order.extras.song ? ", extra chanson en attente" : ""}).`,
      costUsd: 0,
    };
  }
  return { ok: true, detail: "Musique : appeler ElevenLabs Music API", costUsd: 0.3 };
}
