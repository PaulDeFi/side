import { existsSync } from "node:fs";
import path from "node:path";
import type { FunnelStep } from "./funnel.ts";
import { ILLUSTRATION_MANIFEST, type IllustrationSlot } from "./illustration-manifest.ts";
import { FILM_STILLS } from "./stills.ts";

function publicFile(src: string): string {
  return path.join(process.cwd(), "public", src.replace(/^\//, ""));
}

export function illustrationExists(src: string): boolean {
  if (!src.startsWith("/illustrations/") && !src.startsWith("/funnel/")) return false;
  return existsSync(publicFile(src));
}

export function carouselFrames(): IllustrationSlot[] {
  const fromAssets = ILLUSTRATION_MANIFEST.carousel.filter((item) => illustrationExists(item.src));
  return fromAssets.length > 0 ? fromAssets : [...FILM_STILLS];
}

export function funnelIllustration(step: FunnelStep): IllustrationSlot | null {
  const item = ILLUSTRATION_MANIFEST.funnel[step];
  if (!item?.src || !illustrationExists(item.src)) return null;
  return item;
}
