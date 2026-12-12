import { existsSync } from "node:fs";
import { BRAND } from "../brand.ts";
import { hydrateOrderArtifacts, persistFilmDeliverable, persistOrderArtifacts } from "../films.ts";
import type { Order, Scenario } from "../orders.ts";
import { assertTransition, canDeliver } from "../orders.ts";
import { DURATIONS } from "../pricing.ts";
import { assembleFilm } from "./assemble.ts";
import { formatCostLog } from "./costs.ts";
import { assemblyBlockedReason, assemblyRunsHere } from "./ffmpeg.ts";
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
import { buildScenario, isDeliverableScenario } from "./scenario.ts";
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
  const built = await buildScenario(order);
  if (!built.scenario || !isDeliverableScenario(built.scenario)) {
    events.push(event("scenario", false, built.blockedReason || "Scénario bloqué.", 0));
    return {
      orderId: order.id,
      events,
      totalCostUsd: 0,
      blockedReason: built.blockedReason || "Scénario bloqué pour revue manuelle.",
    };
  }
  const scenario = built.scenario;
  events.push(event("scenario", true, `Scénario « ${scenario.title} » (${scenario.model}, ${built.attempts} essai${built.attempts > 1 ? "s" : ""})`, 0));
  const images = await generateReferenceImages(order, scenario);
  events.push(event("images", images.ok, images.detail, images.costUsd));
  try {
    await persistOrderArtifacts(order.id);
  } catch (error) {
    console.error("[pipeline] persist shots", error);
    events.push(event("storage", false, error instanceof Error ? error.message : "stockage images clés", 0));
  }
  const totalCostUsd = events.reduce((s, e) => s + (e.costUsd ?? 0), 0);
  console.info(formatCostLog(order.id, events, totalCostUsd));
  return {
    orderId: order.id,
    events,
    scenario,
    totalCostUsd,
  };
}

export async function runApprovedToQa(order: Order): Promise<PipelineResult> {
  if (order.status !== "rendering") {
    assertTransition(order.status, "rendering");
  }
  const events: PipelineEvent[] = [];
  if (!isDeliverableScenario(order.scenario)) {
    return {
      orderId: order.id,
      events,
      totalCostUsd: 0,
      blockedReason: "Pas de scénario livrable (gabarit de secours interdit).",
    };
  }
  const blockedHost = assemblyBlockedReason();
  if (blockedHost || !assemblyRunsHere()) {
    return {
      orderId: order.id,
      events,
      totalCostUsd: 0,
      blockedReason: blockedHost || "Assemblage ffmpeg refusé sur cet hôte.",
    };
  }
  const seconds = DURATIONS[order.duration].seconds;
  const totals = () => events.reduce((s, e) => s + (e.costUsd ?? 0), 0);
  const blocked = (reason: string): PipelineResult => ({
    orderId: order.id,
    events,
    totalCostUsd: totals(),
    blockedReason: reason,
  });
  const chapters = order.scenario!.chapters;
  const shotsExpected = chapters.length;
  const voiceLinesExpected = chapters.filter((c) => c.narration.trim().length > 0).length;
  const voiceRequired = voiceLinesExpected > 0;

  try {
    const hydrated = await hydrateOrderArtifacts(order.id);
    if (hydrated.downloaded.length) {
      events.push(event("storage", true, `récupéré ${hydrated.downloaded.length} fichiers (bucket films)`, 0));
    }
  } catch (error) {
    console.error("[pipeline] hydrate", error);
  }

  // 1. Un clip par plan. Sans tous les clips, on s'arrête avant de payer la voix et le montage.
  const clips = await generateClips(order, seconds);
  events.push(event("video", clips.ok, clips.detail, clips.costUsd));
  if (!clips.ok) {
    await persistOrderArtifacts(order.id).catch((error) => console.error("[pipeline] persist clips", error));
    console.info(formatCostLog(order.id, events, totals()));
    return blocked("Vidéo : " + clips.detail);
  }

  // 2. Voix : obligatoire dès que le scénario a de la narration.
  const voice = await generateVoiceover(order);
  events.push(event("voice", voice.ok, voice.detail, voice.costUsd));
  if (!voice.ok) {
    await persistOrderArtifacts(order.id).catch((error) => console.error("[pipeline] persist voice", error));
    console.info(formatCostLog(order.id, events, totals()));
    return blocked("Voix : " + voice.detail);
  }

  const music = await generateMusic(order);
  events.push(event("music", music.ok, music.detail, music.costUsd));

  const assembled = await assembleFilm({
    orderId: order.id,
    title: order.scenario!.title,
    clips: clips.files,
    plans: clips.clips?.map((c) => ({ file: c.file, durationS: c.durationS })),
    voiceLines: voice.lines?.map((l) => ({ index: l.index, file: l.file })),
    voicePath: voice.lines?.length ? undefined : voice.file,
    voicePaths: voice.lines?.length ? undefined : voice.files,
    musicPath: music.file,
    brand: BRAND.name,
    durationSec: seconds,
  });
  events.push(event("assemble", assembled.ok, assembled.detail, 0));

  const gate = {
    expectedDurationSec: seconds,
    shotsPresent: countShotFiles(order.id, shotsExpected),
    shotsExpected,
    musicBedPresent: Boolean(music.ok && music.file),
    voiceRequired,
    voiceLinesPresent: voice.lines?.length ?? 0,
    voiceLinesExpected,
    clipsPresent: clips.clips?.length ?? 0,
    clipsExpected: shotsExpected,
    warnings: assembled.warnings ?? [],
  };
  let quality: QualityReport;
  if (assembled.file) {
    try {
      quality = await probeQuality({ file: assembled.file, voiceFile: voice.file, ...gate });
    } catch (error) {
      quality = evaluateQuality({ durationSec: 0, integratedLufs: null, silentGapsSec: [], ...gate });
      events.push(event("quality", false, error instanceof Error ? error.message : "contrôle qualité impossible", 0));
    }
  } else {
    quality = evaluateQuality({ durationSec: 0, integratedLufs: null, silentGapsSec: [], ...gate });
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

  try {
    await persistOrderArtifacts(order.id);
  } catch (error) {
    console.error("[pipeline] persist artifacts", error);
    return blocked("Stockage : " + (error instanceof Error ? error.message : "envoi bucket films"));
  }

  const totalCostUsd = totals();
  console.info(formatCostLog(order.id, events, totalCostUsd));

  return {
    orderId: order.id,
    events,
    filmPath: assembled.file,
    quality,
    totalCostUsd,
    blockedReason: quality.ok
      ? undefined
      : "Contrôles qualité : " +
        quality.checks
          .filter((c) => !c.ok)
          .map((c) => c.detail)
          .join(" ; "),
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

/**
 * Livraison : statut qa_approved, scénario non gabarit ET rapport qualité vert. Sans rapport (disque Vercel perdu,
 * rendu hors pipeline), la livraison est refusée ; ALLOW_UNCHECKED_DELIVERY=1 permet un passage manuel assumé.
 * Le rapport vient de l'argument, sinon de la commande (persistée en base), sinon du disque.
 */
/**
 * Range le résultat d'un rendu sur la commande. Un rendu bloqué revient en scenario_approved : l'action « render »
 * n'accepte que ce statut, et les clips déjà payés sont réutilisés au prochain essai. Le rapport qualité est
 * persisté avec la commande (le disque de la fonction Vercel est éphémère).
 */
export function applyRenderResult(order: Order, result: PipelineResult): void {
  if (result.filmPath) order.filmPath = result.filmPath;
  if (result.quality) order.qualityReport = result.quality;
  order.qaNote = result.blockedReason;
  order.status = result.blockedReason ? "scenario_approved" : "qa_pending";
}

export async function storeRenderOutput(order: Order, result: PipelineResult): Promise<void> {
  applyRenderResult(order, result);
  if (!result.filmPath) return;
  const stored = await persistFilmDeliverable(order, result.filmPath);
  order.filmPath = stored.filmPath;
  if (stored.posterPath) order.posterPath = stored.posterPath;
}

export function deliverOrThrow(order: Order, quality?: QualityReport | null, env: NodeJS.ProcessEnv = process.env): void {
  if (!canDeliver(order)) {
    throw new Error("Livraison refusée : un humain doit valider le film (étape QA).");
  }
  if (!isDeliverableScenario(order.scenario)) {
    throw new Error("Livraison refusée : le gabarit de secours n'est jamais livré.");
  }
  const report = quality ?? order.qualityReport ?? readQualityReportSync(order.id);
  if (!report) {
    if (env.ALLOW_UNCHECKED_DELIVERY === "1") return;
    throw new Error("Livraison refusée : aucun rapport de contrôle qualité pour ce film (ALLOW_UNCHECKED_DELIVERY=1 pour forcer).");
  }
  if (!report.ok) {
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
