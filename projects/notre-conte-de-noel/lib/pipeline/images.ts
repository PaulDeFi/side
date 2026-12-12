import type { Order, Scenario } from "../orders.ts";
import { PROVIDERS } from "./providers.ts";

export type StepResult = { ok: boolean; detail: string; costUsd: number; files: string[] };

export async function generateReferenceImages(order: Order, scenario: Scenario): Promise<StepResult> {
  if (!process.env.FAL_KEY) {
    return {
      ok: true,
      detail: `Pas de FAL_KEY : portraits non générés. Affiche SVG déjà dans la commande ${order.id}. ${scenario.chapters.length} chapitres en attente.`,
      costUsd: 0,
      files: [],
    };
  }
  const model = PROVIDERS.imageModel;
  const prompt = `Illustration de conte de Noël, animation 3D style Pixar, CGI chaleureux, pas d'aquarelle, personnages originaux, pas de marque. Titre : ${scenario.title}`;
  const res = await fetch(`https://fal.run/${model}`, {
    method: "POST",
    headers: {
      Authorization: `Key ${process.env.FAL_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prompt, image_size: "portrait_4_3" }),
  });
  if (!res.ok) {
    return { ok: false, detail: `fal image ${res.status}`, costUsd: 0, files: [] };
  }
  return { ok: true, detail: `Image ${model}`, costUsd: 0.05, files: [] };
}
