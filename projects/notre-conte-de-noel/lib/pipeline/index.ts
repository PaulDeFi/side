import { BRAND } from "../brand.ts";
import type { Order, Scenario } from "../orders.ts";
import { assertTransition, canDeliver } from "../orders.ts";
import { DURATIONS } from "../pricing.ts";
import { buildFallbackScenario } from "./scenario.ts";
import { generateReferenceImages } from "./images.ts";
import { generateClips } from "./video.ts";
import { generateVoiceover } from "./voice.ts";
import { generateMusic } from "./music.ts";
import { assembleFilm } from "./assemble.ts";
import { PROVIDERS } from "./providers.ts";

export { PROVIDERS };

export type PipelineEvent = {
  at: string;
  step: string;
  ok: boolean;
  detail: string;
  costUsd?: number;
};

export type PipelineResult = {
  orderId: string;
  events: PipelineEvent[];
  scenario?: Scenario;
  filmPath?: string;
  totalCostUsd: number;
  blockedReason?: string;
};

function event(step: string, ok: boolean, detail: string, costUsd?: number): PipelineEvent {
  return { at: new Date().toISOString(), step, ok, detail, costUsd };
}

export async function runPaidToScenario(order: Order): Promise<PipelineResult> {
  assertTransition(order.status, "scenario_ready");
  const events: PipelineEvent[] = [];
  const scenario = await buildFallbackScenario(order);
  events.push(event("scenario", true, `Scénario « ${scenario.title} » (${scenario.model})`, 0));
  const images = await generateReferenceImages(order, scenario);
  events.push(event("images", images.ok, images.detail, images.costUsd));
  return {
    orderId: order.id,
    events,
    scenario,
    totalCostUsd: events.reduce((s, e) => s + (e.costUsd ?? 0), 0),
  };
}

export async function runApprovedToQa(order: Order): Promise<PipelineResult> {
  assertTransition(order.status, "rendering");
  const events: PipelineEvent[] = [];
  if (!order.scenario) {
    return {
      orderId: order.id,
      events,
      totalCostUsd: 0,
      blockedReason: "Pas de scénario à filmer.",
    };
  }
  const seconds = DURATIONS[order.duration].seconds;
  const clips = await generateClips(order, seconds);
  events.push(event("video", clips.ok, clips.detail, clips.costUsd));
  const voice = await generateVoiceover(order);
  events.push(event("voice", voice.ok, voice.detail, voice.costUsd));
  const music = await generateMusic(order);
  events.push(event("music", music.ok, music.detail, music.costUsd));
  const assembled = await assembleFilm({
    orderId: order.id,
    title: order.scenario.title,
    clips: clips.files,
    voicePath: voice.file,
    musicPath: music.file,
    brand: BRAND.name,
  });
  events.push(event("assemble", assembled.ok, assembled.detail, 0));
  return {
    orderId: order.id,
    events,
    filmPath: assembled.file,
    totalCostUsd: events.reduce((s, e) => s + (e.costUsd ?? 0), 0),
  };
}

export function deliverOrThrow(order: Order): void {
  if (!canDeliver(order)) {
    throw new Error("Livraison refusée : un humain doit valider le film (étape QA).");
  }
}
