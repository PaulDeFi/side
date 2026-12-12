import type { Order } from "../orders.ts";
import { PROVIDERS } from "./providers.ts";

export type ClipResult = { ok: boolean; detail: string; costUsd: number; files: string[] };

export async function generateClips(order: Order, seconds: number): Promise<ClipResult> {
  const model = PROVIDERS.videoModel;
  const provider = PROVIDERS.video;
  if (!process.env.FAL_KEY) {
    return {
      ok: true,
      detail: `Pas de FAL_KEY : clips ${seconds}s non rendus (${provider} / ${model}). Commande ${order.id}.`,
      costUsd: 0,
      files: [],
    };
  }
  const res = await fetch(`https://fal.run/${model}`, {
    method: "POST",
    headers: {
      Authorization: `Key ${process.env.FAL_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt: `Conte de Noël animé, animation 3D style Pixar, CGI chaleureux, pas d'aquarelle, ${seconds} secondes, français, prénoms : ${order.draft.recipientFirstName}`,
      duration: Math.min(seconds, 45),
    }),
  });
  if (!res.ok) {
    return { ok: false, detail: `fal video ${res.status}`, costUsd: 0, files: [] };
  }
  const cost = 0.1 * Math.min(seconds, 45);
  return { ok: true, detail: `Clip ${model}`, costUsd: cost, files: [] };
}
