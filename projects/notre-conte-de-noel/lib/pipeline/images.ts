import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import type { Order, Scenario } from "../orders.ts";
import { readPhoto } from "../photos.ts";
import { IDENTITY_PRESERVE, faceBuffersForDraft } from "../poster.ts";
import { callFal, callGemini, type PaidFetch } from "../poster-providers.ts";
import { writableDataDir } from "../storage.ts";
import { imageUsdPerShot } from "./costs.ts";
import { allowPaidPipeline, PROVIDERS } from "./providers.ts";

export type StepResult = { ok: boolean; detail: string; costUsd: number; files: string[] };

export const SHOT_WIDTH = 1280;
export const SHOT_HEIGHT = 720;

export function shotsDir(orderId: string): string {
  return path.join(writableDataDir(), "films", orderId, "shots");
}

export async function mockShotBuffer(): Promise<Buffer> {
  return sharp({
    create: {
      width: SHOT_WIDTH,
      height: SHOT_HEIGHT,
      channels: 3,
      background: { r: 28, g: 39, b: 64 },
    },
  })
    .jpeg({ quality: 80 })
    .toBuffer();
}

/** Recadrages de visages, puis la photo entière (couple), comme l'affiche. */
export async function identityReferenceBuffers(order: Order): Promise<Buffer[]> {
  const faces = await faceBuffersForDraft(order.draft);
  const wholePath = order.photoPath || order.draft.photoPath;
  const whole = wholePath ? await readPhoto(wholePath) : null;
  const refs = [...faces];
  if (whole?.length) {
    let jpeg = whole;
    try {
      jpeg = await sharp(whole).jpeg({ quality: 85 }).toBuffer();
    } catch {
      jpeg = whole;
    }
    refs.push(jpeg);
  }
  return refs;
}

export function shotPrompt(
  order: Order,
  chapter: { heading: string; visual: string },
  index: number,
  total: number,
): string {
  const names = [order.draft.buyerFirstName, order.draft.recipientFirstName, order.draft.recipientSecondName]
    .map((name) => name.trim())
    .filter(Boolean);
  return [
    "Plan 16:9 d'un film d'animation de Noël, animation 3D style Pixar, CGI chaleureux, peau subsurface, éclairage cinéma, pas d'aquarelle, pas de 2D plat, pas de photoréalisme.",
    IDENTITY_PRESERVE,
    "Les images jointes sont d'abord les recadrages de visages, puis la photo du couple entière. Chaque visage de référence correspond à une personne à l'écran. Pas de visage générique.",
    names.length ? `Personnages : ${names.join(" et ")}.` : "",
    `Plan ${index + 1}/${total} — ${chapter.heading}. ${chapter.visual}`,
    "Neige douce, lumière dorée. Aucun texte dans l'image, aucune marque déposée.",
  ]
    .filter(Boolean)
    .join(" ");
}

async function renderShot(params: {
  prompt: string;
  photos: Buffer[];
  fetchImpl?: PaidFetch;
}): Promise<Buffer> {
  const model = PROVIDERS.imageModel;
  const geminiOk = Boolean(process.env.GEMINI_API_KEY) && PROVIDERS.image !== "fal";
  const falOk = Boolean(process.env.FAL_KEY) && PROVIDERS.image !== "gemini";
  if (geminiOk) {
    return callGemini({
      apiKey: process.env.GEMINI_API_KEY as string,
      prompt: params.prompt,
      photos: params.photos,
      fetchImpl: params.fetchImpl,
    });
  }
  if (!falOk) throw new Error("Pas de clé image pour les plans.");
  return callFal({
    apiKey: process.env.FAL_KEY as string,
    prompt: params.prompt,
    photos: params.photos,
    model,
    fetchImpl: params.fetchImpl,
    aspectRatio: "16:9",
    imageSize: { width: SHOT_WIDTH, height: SHOT_HEIGHT },
  });
}

export async function generateReferenceImages(
  order: Order,
  scenario: Scenario,
  opts?: { fetchImpl?: PaidFetch },
): Promise<StepResult> {
  const dir = shotsDir(order.id);
  await mkdir(dir, { recursive: true });
  const files: string[] = [];
  const mock = !allowPaidPipeline();
  const wantPaid = !mock && Boolean(process.env.FAL_KEY || process.env.GEMINI_API_KEY);

  if (!wantPaid && !mock) {
    return {
      ok: true,
      detail: `Pas de clé image : portraits non générés. Affiche SVG déjà dans la commande ${order.id}. ${scenario.chapters.length} chapitres en attente.`,
      costUsd: 0,
      files: [],
    };
  }

  const photos = mock ? [] : await identityReferenceBuffers(order);
  let costUsd = 0;
  const total = scenario.chapters.length;

  for (const [index, chapter] of scenario.chapters.entries()) {
    const dest = path.join(dir, `shot-${index + 1}.jpg`);
    const prompt = shotPrompt(order, chapter, index, total);
    try {
      const buf = mock
        ? await mockShotBuffer()
        : await renderShot({ prompt, photos, fetchImpl: opts?.fetchImpl });
      await writeFile(dest, buf);
      files.push(dest);
      if (!mock) costUsd += imageUsdPerShot();
    } catch (error) {
      const detail = error instanceof Error ? error.message : "erreur plan";
      return { ok: false, detail: `Plan ${index + 1} : ${detail}`, costUsd, files };
    }
  }

  const model = mock ? "mock" : PROVIDERS.imageModel;
  return {
    ok: true,
    detail: `${files.length} plans ${model} (Nano Banana Pro, visages + photo entière), ${costUsd.toFixed(2)} $`,
    costUsd,
    files,
  };
}
