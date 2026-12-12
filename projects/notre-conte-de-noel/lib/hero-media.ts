import { existsSync } from "node:fs";
import path from "node:path";

function publicExists(rel: string): boolean {
  return existsSync(path.join(process.cwd(), "public", rel.replace(/^\//, "")));
}

/** Absents du dépôt : ne pas les demander (404). Remettre le chemin quand le fichier existe. */
export const HERO_WIDE_SRC = publicExists("films/hero-16x9.mp4") ? "/films/hero-16x9.mp4" : null;
export const HERO_TALL_SRC = publicExists("films/hero-9x16.mp4") ? "/films/hero-9x16.mp4" : null;
