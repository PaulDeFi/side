import sharp from "sharp";
import type { Draft, PortraitRole } from "./funnel.ts";
import { funnelCharacters, isCoupleLike, titleFromDraft } from "./funnel.ts";
import { storePhoto, readPhoto } from "./photos.ts";
import { previewCostBudgetUsd } from "./preview.ts";
import { allowAiPosterHit } from "./rate-limit.ts";
import { callFal, callGemini, POSTER_COST_USD, type PaidFetch } from "./poster-providers.ts";
import { renderPosterText } from "./poster-font.ts";

export const POSTER_WIDTH = 768;
export const POSTER_HEIGHT = 1024;

export type PosterKind = "ai" | "template";
export type PosterProvider = "gemini" | "fal" | "mock";

export type PosterResult = {
  kind: PosterKind;
  svg: string;
  path?: string;
  provider?: PosterProvider;
  costUsd: number;
  detail: string;
};

function esc(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function filmPosterTitle(draft: Draft): string {
  const who = titleFromDraft(draft);
  if (!who || who === "Votre conte" || who === "Votre film") return "La magie de Noël";
  return `${who} et la magie de Noël`;
}

export function wrapPosterTitle(title: string, max = 26): string[] {
  if (title.length <= max) return [title];
  const cut = title.lastIndexOf(" ", max);
  if (cut < 8) return [title.slice(0, max), title.slice(max).trim()];
  return [title.slice(0, cut), title.slice(cut + 1)];
}

export const IDENTITY_PRESERVE =
  "Préserve l'identité de la personne sur la photo de référence : forme du visage, nez, sourcils, barbe ou absence de barbe, cheveux (couleur, coupe, implantation), couleur de peau, âge, lunettes si présentes. C'est la même personne, en personnage 3D style Pixar, pas un visage générique.";

export function characterPrompt(draft: Draft, role: PortraitRole, name: string): string {
  const looks =
    role === "buyer"
      ? draft.appearanceBuyer
      : role === "pet"
        ? { hair: draft.petCoat, eyes: "", extra: `${draft.petKind} ${draft.petBreed}`.trim() }
        : draft.appearance;
  const who = role === "pet" ? `animal de compagnie (${draft.petKind || "chien ou chat"}) nommé ${name}` : `personnage de conte nommé ${name}`;
  const looksLine = [looks.hair && `cheveux ${looks.hair}`, looks.eyes && `yeux ${looks.eyes}`, looks.extra]
    .filter(Boolean)
    .join(", ");
  return [
    "Portrait vertical de personnage de conte de Noël, format 3:4, animation 3D style Pixar, CGI stylisé, peau subsurface, éclairage cinéma, pas d'aquarelle, pas de 2D plat, pas de photoréalisme.",
    IDENTITY_PRESERVE,
    `Sujet : ${who}${looksLine ? `. Traits complémentaires : ${looksLine}` : ""}.`,
    "La première image jointe est le recadrage du visage choisi. Neige douce, lumière dorée. Aucun texte dans l'image, aucune marque déposée.",
  ].join(" ");
}

export function characterTemplateSvg(name: string, role: PortraitRole): string {
  const fill = role === "pet" ? "#C4A35A" : "#F6EBD8";
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="400" height="520" viewBox="0 0 400 520" role="img" aria-label="Portrait ${esc(name)}">
  <rect width="400" height="520" fill="#1C2740"/>
  <circle cx="200" cy="210" r="78" fill="${fill}"/>
  <ellipse cx="200" cy="400" rx="110" ry="90" fill="${fill}" opacity="0.85"/>
  <text x="200" y="490" text-anchor="middle" fill="#C4A35A" font-size="22" font-family="Onest, ui-sans-serif, sans-serif">${esc(name)}</text>
</svg>`;
}

export function imagePrompt(draft: Draft): string {
  const mood =
    draft.mood === "drole"
      ? "ton drôle et chaleureux"
      : draft.mood === "aventure"
        ? "petite aventure hivernale"
        : "ton tendre, conte de Noël";
  const people = funnelCharacters({
    ...draft,
    recipientFirstName: draft.recipientFirstName.trim() || "Le héros",
  }).filter((person) => person.role !== "pet");
  const names = people.map((person) => person.name).filter(Boolean);
  const couple = isCoupleLike(draft.recipient) && names.length >= 2;
  const who = couple
    ? `Les DEUX personnes du couple doivent apparaître, reconnaissables : ${names.join(" et ")}. Pas un seul personnage, pas de visage générique, pas de renne à la place d'un humain.`
    : names.length
      ? `Personnage 3D inspiré de ${names.join(" et ")}.`
      : "Personnage 3D inspiré des photos de référence.";
  return [
    "Affiche verticale de film d'animation de Noël, format 3:4, animation 3D style Pixar, CGI chaleureux, peau subsurface, éclairage cinéma, pas d'aquarelle, pas de 2D plat.",
    IDENTITY_PRESERVE,
    "Neige, sapins, lumière dorée, ciel de réveillon. Pas de photoréalisme, aucune marque déposée.",
    who,
    "Les images jointes sont les recadrages de visages, dans le même ordre que les prénoms. Chaque visage de référence correspond à une personne à l'écran.",
    `Ambiance : ${mood}.`,
    "Aucun texte, aucun titre, aucun sous-titre, aucun générique dans l'image.",
  ].join(" ");
}

export function bufferFromDataUrl(src: string): Buffer | null {
  if (!src.startsWith("data:")) return null;
  const comma = src.indexOf(",");
  if (comma < 0) return null;
  try {
    return Buffer.from(src.slice(comma + 1), "base64");
  } catch {
    return null;
  }
}

async function jpegBuffer(raw: Buffer): Promise<Buffer> {
  try {
    return await sharp(raw).jpeg({ quality: 85 }).toBuffer();
  } catch {
    return raw;
  }
}

/** Recadrage du visage choisi pour un rôle, sinon photo stockée. */
export async function faceBufferForRole(draft: Draft, role: PortraitRole): Promise<Buffer | undefined> {
  const faceId = draft.photoAssign?.[role];
  const face = (draft.photoFaces || []).find((item) => item.id === faceId);
  if (face?.src) {
    const fromData = bufferFromDataUrl(face.src);
    if (fromData) return jpegBuffer(fromData);
  }
  const stored = draft.photos?.[role] || (role === "recipient" ? draft.photoPath : "");
  if (stored) {
    const raw = await readPhoto(stored);
    if (raw) return jpegBuffer(raw);
  }
  return undefined;
}

export async function faceBuffersForDraft(draft: Draft): Promise<Buffer[]> {
  const people = funnelCharacters({
    ...draft,
    recipientFirstName: draft.recipientFirstName.trim() || "Le héros",
  }).filter((person) => person.role !== "pet");
  const buffers: Buffer[] = [];
  for (const person of people) {
    const buf = await faceBufferForRole(draft, person.role);
    if (buf) buffers.push(buf);
  }
  if (buffers.length) return buffers;
  if (draft.photoPath) {
    const raw = await readPhoto(draft.photoPath);
    if (raw) return [await jpegBuffer(raw)];
  }
  return [];
}

export function posterProviderMode(): "mock" | "gemini" | "fal" | "auto" | "off" {
  const raw = (process.env.PREVIEW_IMAGE_PROVIDER || "auto").toLowerCase();
  if (raw === "mock" || raw === "gemini" || raw === "fal" || raw === "off") return raw;
  return "auto";
}

/** Clés payantes uniquement — le mode mock ne compte pas. */
export function shouldCallPaidImageApi(): boolean {
  const mode = posterProviderMode();
  if (mode === "mock" || mode === "off") return false;
  if (previewCostBudgetUsd() < POSTER_COST_USD) return false;
  if (mode === "gemini") return Boolean(process.env.GEMINI_API_KEY);
  if (mode === "fal") return Boolean(process.env.FAL_KEY);
  return Boolean(process.env.GEMINI_API_KEY || process.env.FAL_KEY);
}

export async function mockSceneBuffer(): Promise<Buffer> {
  return sharp({
    create: {
      width: POSTER_WIDTH,
      height: POSTER_HEIGHT,
      channels: 3,
      background: { r: 28, g: 39, b: 64 },
    },
  })
    .jpeg({ quality: 80 })
    .toBuffer();
}

async function fitOverlay(
  buffer: Buffer,
  width: number,
  height: number,
  maxWidth: number,
  maxHeight: number,
): Promise<{ buffer: Buffer; width: number; height: number }> {
  if (width <= maxWidth && height <= maxHeight) return { buffer, width, height };
  const fitted = await sharp(buffer)
    .resize({
      width: Math.min(width, maxWidth),
      height: Math.min(height, maxHeight),
      fit: "inside",
    })
    .png()
    .toBuffer({ resolveWithObject: true });
  return {
    buffer: fitted.data,
    width: fitted.info.width ?? width,
    height: fitted.info.height ?? height,
  };
}

export async function overlayPoster(scene: Buffer, title: string): Promise<Buffer> {
  const base = await sharp(scene)
    .rotate()
    .resize(POSTER_WIDTH, POSTER_HEIGHT, { fit: "cover" })
    .toBuffer();
  const fadeSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${POSTER_WIDTH}" height="${POSTER_HEIGHT}">
      <defs>
        <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1C2740" stop-opacity="0"/>
          <stop offset="35%" stop-color="#1C2740" stop-opacity="0.7"/>
          <stop offset="100%" stop-color="#1C2740" stop-opacity="0.94"/>
        </linearGradient>
      </defs>
      <rect x="0" y="${POSTER_HEIGHT - 240}" width="${POSTER_WIDTH}" height="240" fill="url(#fade)"/>
    </svg>`,
  );
  const fade = await sharp(fadeSvg, { density: 72 }).resize(POSTER_WIDTH, POSTER_HEIGHT).png().toBuffer();
  const layers: { input: Buffer; top: number; left: number }[] = [{ input: fade, top: 0, left: 0 }];
  const maxTextWidth = POSTER_WIDTH - 32;
  const lines = wrapPosterTitle(title);
  const startY = POSTER_HEIGHT - 150 - (lines.length - 1) * 52;
  for (const [i, line] of lines.entries()) {
    const raw = await renderPosterText(line, 400, "#F6EBD8");
    const text = await fitOverlay(raw.buffer, raw.width, raw.height, maxTextWidth, 120);
    layers.push({
      input: text.buffer,
      top: Math.max(0, Math.round(startY + i * 52 - text.height)),
      left: Math.max(0, Math.round((POSTER_WIDTH - text.width) / 2)),
    });
  }
  const brandRaw = await renderPosterText("Notre Conte de Noël", 160, "#C4A35A");
  const brand = await fitOverlay(brandRaw.buffer, brandRaw.width, brandRaw.height, maxTextWidth, 48);
  layers.push({
    input: brand.buffer,
    top: Math.max(0, POSTER_HEIGHT - 24 - brand.height),
    left: Math.max(0, Math.round((POSTER_WIDTH - brand.width) / 2)),
  });
  const markRaw = await renderPosterText("Aperçu", 180, "#F6EBD8", 0.62);
  const mark = await fitOverlay(markRaw.buffer, markRaw.width, markRaw.height, 200, 48);
  layers.push({
    input: mark.buffer,
    top: 18,
    left: Math.max(0, POSTER_WIDTH - 24 - mark.width),
  });
  return sharp(base).composite(layers).jpeg({ quality: 86 }).toBuffer();
}

export async function composePreviewPoster(params: {
  draft: Draft;
  svg: string;
  ip: string;
  fetchImpl?: PaidFetch;
  prompt?: string;
  overlayTitle?: string;
  photos?: Buffer[];
}): Promise<PosterResult> {
  const { draft, svg, ip } = params;
  const mode = posterProviderMode();
  if (mode === "off") {
    return { kind: "template", svg, costUsd: 0, detail: "aperçu template (désactivé)" };
  }

  const wantMock = mode === "mock";
  const wantPaid = !wantMock && shouldCallPaidImageApi();
  if (!wantMock && !wantPaid) {
    return { kind: "template", svg, costUsd: 0, detail: "pas de clé image : template" };
  }

  if (wantPaid && !(await allowAiPosterHit(ip))) {
    return { kind: "template", svg, costUsd: 0, detail: "quota aperçu IA atteint : template" };
  }

  try {
    let raw: Buffer | null = null;
    let provider: PosterProvider | undefined;
    let costUsd = 0;
    const photos = params.photos?.length ? params.photos : await faceBuffersForDraft(draft);
    const prompt = params.prompt || imagePrompt(draft);

    if (wantMock) {
      raw = await mockSceneBuffer();
      provider = "mock";
    } else {
      const geminiOk = Boolean(process.env.GEMINI_API_KEY) && mode !== "fal";
      const falOk = Boolean(process.env.FAL_KEY) && mode !== "gemini";
      if (geminiOk) {
        try {
          raw = await callGemini({
            apiKey: process.env.GEMINI_API_KEY as string,
            prompt,
            photos,
            fetchImpl: params.fetchImpl,
          });
          provider = "gemini";
          costUsd = POSTER_COST_USD;
        } catch (error) {
          console.error("[poster] Gemini a échoué, fallback fal/template", error);
        }
      }
      if (!raw && falOk) {
        try {
          raw = await callFal({
            apiKey: process.env.FAL_KEY as string,
            prompt,
            photos,
            fetchImpl: params.fetchImpl,
          });
          provider = "fal";
          costUsd = POSTER_COST_USD;
        } catch (error) {
          console.error("[poster] fal a échoué, fallback template", error);
        }
      }
    }

    if (!raw || !provider) {
      return { kind: "template", svg, costUsd: 0, detail: "génération IA indisponible : template" };
    }

    let titled: Buffer;
    try {
      titled = await overlayPoster(raw, params.overlayTitle || filmPosterTitle(draft));
    } catch (error) {
      console.error("[poster] overlay Onest a échoué, JPEG sans titre", error);
      titled = await sharp(raw).rotate().resize(POSTER_WIDTH, POSTER_HEIGHT, { fit: "cover" }).jpeg({ quality: 86 }).toBuffer();
    }
    const stored = await storePhoto({
      buffer: titled,
      contentType: "image/jpeg",
      filename: "poster.jpg",
    });
    return {
      kind: "ai",
      svg,
      path: stored.path,
      provider,
      costUsd,
      detail: `affiche ${provider}`,
    };
  } catch (error) {
    console.error("[poster] repli template", error);
    return {
      kind: "template",
      svg,
      costUsd: 0,
      detail: error instanceof Error ? error.message : "erreur affiche",
    };
  }
}

export function posterPublicUrl(storagePath: string): string {
  return `/api/photos?path=${encodeURIComponent(storagePath)}`;
}

export async function composeCharacterPortrait(params: {
  draft: Draft;
  role: PortraitRole;
  name: string;
  ip: string;
  fetchImpl?: PaidFetch;
}): Promise<PosterResult> {
  const svg = characterTemplateSvg(params.name, params.role);
  const face = await faceBufferForRole(params.draft, params.role);
  const fake: Draft = {
    ...params.draft,
    recipientFirstName: params.name,
    recipientSecondName: "",
    buyerFirstName: "",
  };
  const result = await composePreviewPoster({
    draft: fake,
    svg,
    ip: params.ip,
    fetchImpl: params.fetchImpl,
    prompt: characterPrompt(params.draft, params.role, params.name),
    overlayTitle: params.name,
    photos: face ? [face] : [],
  });
  return { ...result, svg, detail: result.detail.replace("affiche", "portrait") };
}
