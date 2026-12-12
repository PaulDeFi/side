import { BRAND, DELIVERY } from "./brand.ts";
import type { Draft } from "./funnel.ts";
import { titleFromDraft } from "./funnel.ts";

function esc(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function posterTitle(draft: Draft): string {
  return titleFromDraft(draft);
}

export function buildPosterSvg(draft: Draft): string {
  const title = esc(posterTitle(draft));
  const subtitle = esc(
    draft.mood === "drole"
      ? "Un conte drôle pour le réveillon"
      : draft.mood === "aventure"
        ? "Un conte d'aventure pour le réveillon"
        : "Un conte tendre pour le réveillon",
  );
  const names = esc(
    [draft.buyerFirstName, draft.recipientFirstName, draft.recipientSecondName]
      .map((n) => n.trim())
      .filter(Boolean)
      .join(" · ") || "Vos prénoms",
  );

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1200" role="img" aria-label="Affiche ${title}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1C2740"/>
      <stop offset="55%" stop-color="#2C4A3E"/>
      <stop offset="100%" stop-color="#7A1F2B"/>
    </linearGradient>
  </defs>
  <rect width="800" height="1200" fill="url(#sky)"/>
  <circle cx="120" cy="140" r="3" fill="#F6EBD8" opacity="0.9"/>
  <circle cx="680" cy="90" r="2" fill="#F6EBD8" opacity="0.8"/>
  <circle cx="540" cy="200" r="2.5" fill="#F6EBD8"/>
  <circle cx="260" cy="80" r="2" fill="#C4A35A"/>
  <circle cx="400" cy="160" r="2" fill="#F6EBD8" opacity="0.7"/>
  <circle cx="90" cy="320" r="2" fill="#F6EBD8"/>
  <circle cx="720" cy="360" r="3" fill="#C4A35A"/>
  <ellipse cx="400" cy="980" rx="340" ry="90" fill="#16382B" opacity="0.55"/>
  <path d="M80 980 L180 640 L280 980 Z" fill="#1D3D32"/>
  <path d="M520 1000 L640 600 L760 1000 Z" fill="#16382B"/>
  <path d="M300 1000 L400 520 L500 1000 Z" fill="#245544"/>
  <rect x="340" y="820" width="120" height="160" rx="8" fill="#F6EBD8"/>
  <rect x="352" y="832" width="96" height="136" rx="4" fill="#7A1F2B"/>
  <text x="400" y="910" text-anchor="middle" fill="#C4A35A" font-size="18" font-family="Onest, ui-sans-serif, sans-serif">24.12</text>
  <text x="400" y="250" text-anchor="middle" fill="#C4A35A" font-size="22" font-family="Onest, ui-sans-serif, sans-serif" letter-spacing="4">${esc(BRAND.name.toUpperCase())}</text>
  <text x="400" y="420" text-anchor="middle" fill="#F6EBD8" font-size="54" font-family="Onest, ui-sans-serif, sans-serif">${title}</text>
  <text x="400" y="480" text-anchor="middle" fill="#F4EBD8" font-size="22" font-family="Onest, ui-sans-serif, sans-serif">${subtitle}</text>
  <line x1="250" y1="520" x2="550" y2="520" stroke="#C4A35A" stroke-width="2"/>
  <text x="400" y="570" text-anchor="middle" fill="#F6EBD8" font-size="20" font-family="Onest, ui-sans-serif, sans-serif">${names}</text>
  <text x="400" y="1120" text-anchor="middle" fill="#F6EBD8" font-size="18" font-family="Onest, ui-sans-serif, sans-serif">Première le ${esc(DELIVERY.label)}</text>
  <text x="400" y="1160" text-anchor="middle" fill="#C4A35A" font-size="14" font-family="Onest, ui-sans-serif, sans-serif">Affiche de travail — film dessiné avec une IA, relu par un humain</text>
</svg>`;
}

export function dataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function previewCostBudgetUsd(): number {
  return Number(process.env.MAX_PREVIEW_COST_USD || 0.25);
}

/** Sans clé image (et hors mock), on reste sur l'affiche SVG (0 $). */
export function shouldCallImageApi(): boolean {
  if (process.env.PREVIEW_IMAGE_PROVIDER === "mock") return false;
  if (previewCostBudgetUsd() < 0.03) return false;
  return Boolean(process.env.GEMINI_API_KEY || process.env.FAL_KEY);
}
