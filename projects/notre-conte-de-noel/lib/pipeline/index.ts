import { BRAND } from "../brand.ts";
import type { Order, Scenario } from "../orders.ts";
import { assertTransition, canDeliver } from "../orders.ts";
import { DURATIONS } from "../pricing.ts";
import { existsSync } from "node:fs";
import { assembleFilm } from "./assemble.ts";
import { generateReferenceImages, shotsDir } from "./images.ts";
import { generateMusic } from "./music.ts";
import { PROVIDERS } from "./providers.ts";
import {
  evaluateQuality,
  probeQuality,
  readQualityReportSync,
  writeQualityReport,
  type QualityReport,
} from "./quality.ts";
import { buildFallbackScenario } from "./scenario.ts";
import { generateClips } from "./video.ts";
import { generateVoiceover } from "./voice.ts";

export { PROVIDERS };
export type { QualityReport };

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
  quality?: QualityReport;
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
  if (order.status !== "rendering") {
    assertTransition(order.status, "rendering");
  }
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
  const shotsExpected = order.scenario.chapters.length;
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
    durationSec: seconds,
  });
  events.push(event("assemble", assembled.ok, assembled.detail, 0));

  const shotsPresent = clips.files.length || countShotFiles(order.id, shotsExpected);
  let quality: QualityReport;
  if (assembled.file) {
    try {
      quality = await probeQuality({
        file: assembled.file,
        expectedDurationSec: seconds,
        shotsPresent,
        shotsExpected,
      });
    } catch (error) {
      quality = evaluateQuality({
        durationSec: 0,
        expectedDurationSec: seconds,
        integratedLufs: null,
        silentGapsSec: [],
        shotsPresent,
        shotsExpected,
      });
      events.push(
        event("quality", false, error instanceof Error ? error.message : "contrôle qualité impossible", 0),
      );
    }
  } else {
    quality = evaluateQuality({
      durationSec: 0,
      expectedDurationSec: seconds,
      integratedLufs: null,
      silentGapsSec: [],
      shotsPresent,
      shotsExpected,
    });
  }
  await writeQualityReport(order.id, quality);
  events.push(
    event(
      "quality",
      quality.ok,
      quality.checks.map((check) => `${check.id}: ${check.ok ? "ok" : check.detail}`).join(" · "),
      0,
    ),
  );

  return {
    orderId: order.id,
    events,
    filmPath: assembled.file,
    quality,
    totalCostUsd: events.reduce((s, e) => s + (e.costUsd ?? 0), 0),
    blockedReason: quality.ok ? undefined : "Contrôles qualité : " + quality.checks.filter((c) => !c.ok).map((c) => c.detail).join(" ; "),
  };
}

function countShotFiles(orderId: string, expected: number): number {
  const dir = shotsDir(orderId);
  let n = 0;
  for (let i = 1; i <= expected; i++) {
    if (existsSync(`${dir}/shot-${i}.jpg`)) n += 1;
  }
  return n;
}

export function deliverOrThrow(order: Order, quality?: QualityReport | null): void {
  if (!canDeliver(order)) {
    throw new Error("Livraison refusée : un humain doit valider le film (étape QA).");
  }
  const report = quality === undefined ? readQualityReportSync(order.id) : quality;
  if (report && !report.ok) {
    throw new Error(
      "Livraison refusée : contrôles qualité (" +
        report.checks
          .filter((check) => !check.ok)
          .map((check) => check.detail)
          .join(" ; ") +
        ").",
    );
  }
}
