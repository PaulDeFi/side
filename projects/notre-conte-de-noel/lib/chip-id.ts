import { FUNNEL_ASSET_FILES } from "./funnel-asset-files.ts";

/** Identifiant stable pour /funnel/<étape>/<option>.webp (branche assets/funnel-illustrations). */

export const FUNNEL_SHARED_SRC = "/funnel/shared/surprise.webp";
export const FUNNEL_AUTRE_SRC = "/funnel/shared/autre.webp";

/** Options dessinées avec le couple adulte, à décliner si le flux n'est pas un couple. */
export const SHARED_COUPLE_OPTIONS = [
  { step: "histoire-detail", option: "son-rire" },
  { step: "histoire-detail", option: "son-regard" },
  { step: "histoire-detail", option: "imprevu" },
  { step: "present-detail", option: "soirees-jeux" },
] as const;

export const CONTEXT_GROUPS = ["enfant", "parent", "grands-parents"] as const;

const LABEL_IDS: Record<string, string> = {
  "Mon mari": "mari",
  "Ma femme": "femme",
  "Un enfant": "enfants",
  "Un petit-enfant": "petit-enfant",
  "Ma meilleure amie": "meilleure-amie",
  "Mon meilleur ami": "meilleur-ami",
  "Mes parents": "parents",
  "Un couple d'amis": "couple-amis",
  "Les grands-parents": "grands-parents",
  Maman: "maman",
  Papa: "papa",
  "Quelqu'un d'autre": "autre",
  Noël: "noel",
  "Pour le dire": "amour",
  "Un anniversaire": "anniversaire",
  "Nos années à deux": "couple",
  "Un mariage": "mariage",
  "Juste comme ça": "comme-ca",
  Tendre: "romantique",
  Drôle: "drole",
  Aventure: "aventure",
  "Douce pour s'endormir": "douce",
  Autre: "autre",
  "Personne d'autre": "personne-dautre",
  "Taches de rousseur": "taches-de-rousseur",
  "Dans la même équipe": "meme-equipe",
  "Dès le premier jour": "premier-jour",
  "Dans des services différents": "services-differents",
  "À une soirée d'entreprise": "soiree-entreprise",
  "On se croisait sans arrêt": "on-se-croisait",
  "Un coup de pouce du destin": "coup-de-pouce",
  "Nos chemins se sont recroisés": "chemins-recroises",
  "Un message égaré": "message-egare",
  "Son rire": "son-rire",
  "Son regard": "son-regard",
  "Un imprévu": "imprevu",
  "Nous deux": "nous-deux",
  "Les enfants": "les-enfants",
  "Toute la famille": "toute-la-famille",
  "Des amis": "des-amis",
  "Notre animal": "notre-animal",
  "Les invités du réveillon": "invites-reveillon",
  "Un plat brûlé": "plat-brule",
  "Un verre renversé": "verre-renverse",
  "En retard ou au mauvais endroit": "en-retard",
  "Un cadeau raté": "cadeau-rate",
  "Soirées jeux": "soirees-jeux",
  "Nos vieilles histoires": "vieilles-histoires",
  "Nos blagues à nous": "nos-blagues",
  "Les enfants ou les animaux": "enfants-animaux",
  "Le café du matin": "cafe-du-matin",
  "La promenade du dimanche": "promenade-dimanche",
  "Cuisiner ensemble": "cuisiner-ensemble",
  Surprise: "surprise",
  "Aimé(e)": "aime",
  "Fier / fière": "fier",
  "Fier(e)": "fier",
  "Ému(e)": "emu",
};

export function slugChip(label: string): string {
  return label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/œ/gi, "oe")
    .replace(/æ/gi, "ae")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function chipId(label: string): string {
  return LABEL_IDS[label] ?? slugChip(label);
}

export function chipImageSrc(step: string, optionId: string): string {
  return `/funnel/${step}/${optionId}.webp`;
}

const PLAIN_STEPS = new Set(["apparence-1", "apparence-2"]);

export function isPlainChipStep(step: string): boolean {
  return PLAIN_STEPS.has(step);
}

/** Slug des fichiers générés (apostrophe → tiret, parenthèses conservées en suffixe). */
export function archiveSlug(label: string): string {
  return label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/œ/gi, "oe")
    .replace(/æ/gi, "ae")
    .toLowerCase()
    .replace(/['’]/g, "-")
    .replace(/\(/g, "-")
    .replace(/\)/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function fileTone(tone?: string | null): string | undefined {
  if (!tone || tone === "all") return undefined;
  if (tone === "autre") return "couple";
  return tone;
}

function addCandidate(list: string[], src: string) {
  if (!list.includes(src)) list.push(src);
}

function assetRel(src: string): string {
  return src.replace(/^\/funnel\//, "");
}

function contextGroup(opts: { tone?: string | null; context?: string | null }): string | undefined {
  const ctx = opts.context || "";
  const tone = opts.tone || "";
  if (ctx === "enfants" || ctx === "petit-enfant" || ctx === "enfant" || tone === "enfant") return "enfant";
  if (ctx === "maman" || ctx === "papa" || ctx === "parents" || ctx === "parent" || tone === "parent") {
    return "parent";
  }
  if (ctx === "grands-parents" || tone === "grands-parents") return "grands-parents";
  return undefined;
}

/** Groupe enfant / parent / grands-parents seulement. Jamais --mari ni --etoiles--destinataire. */
export function contextKeys(opts: { tone?: string | null; context?: string | null }): string[] {
  const group = contextGroup(opts);
  return group ? [group] : [];
}

export function isCoupleOnlyOption(step: string, optionId: string): boolean {
  return SHARED_COUPLE_OPTIONS.some((row) => row.step === step && row.option === optionId);
}

/** Fichier préfixé couple- : dessin du couple adulte, pas un ami ni « quelqu'un d'autre ». */
export function isCoupleDrawnFile(rel: string): boolean {
  const file = rel.split("/").pop() || "";
  return file.startsWith("couple-");
}

/** Surprise et « Personne d'autre » : chip texte, jamais une case vide. */
export function isTextOnlyChip(optionId: string, label?: string): boolean {
  if (optionId === "surprise" || optionId === "personne-dautre" || optionId === "je-ne-sais-plus") return true;
  return label === "Surprise" || label === "Personne d'autre" || label === "Je ne sais plus";
}

/** Ami(e) et « quelqu'un d'autre » : pas l'image de couple (liste fixe ou fichier couple-*). */
export function hideCoupleFallback(step: string, optionId: string, tone?: string | null): boolean {
  if (tone !== "ami" && tone !== "autre") return false;
  return isCoupleOnlyOption(step, optionId);
}

/** Chemin réel sous /funnel/, d'après l'option du code, le ton, et le manifeste des fichiers. */
export function resolveFunnelImageSrc(
  step: string,
  optionId: string,
  opts: { label?: string; tone?: string | null; context?: string | null } = {},
): string {
  const tone = fileTone(opts.tone);
  const slugs = [optionId];
  if (opts.label) {
    for (const extra of [archiveSlug(opts.label), slugChip(opts.label), chipId(opts.label)]) {
      if (!slugs.includes(extra)) slugs.push(extra);
    }
  }
  const contexts = contextKeys(opts);
  const candidates: string[] = [];
  for (const slug of slugs) {
    for (const ctx of contexts) {
      addCandidate(candidates, `/funnel/${step}/${slug}--${ctx}.webp`);
    }
    if (tone) addCandidate(candidates, `/funnel/${step}/${tone}-${slug}.webp`);
    addCandidate(candidates, `/funnel/${step}/${slug}.webp`);
    addCandidate(candidates, `/funnel/shared/${slug}.webp`);
  }
  if (optionId === "autre" || opts.label === "Autre") {
    addCandidate(candidates, FUNNEL_AUTRE_SRC);
  }
  if (optionId === "surprise" || opts.label === "Surprise") {
    addCandidate(candidates, FUNNEL_SHARED_SRC);
  }
  for (const src of candidates) {
    if (FUNNEL_ASSET_FILES.has(assetRel(src))) return src;
  }
  return candidates[0] ?? chipImageSrc(step, optionId);
}

/** Chemin d'image seulement s'il existe ; jamais un 404 ni le surprise générique. */
export function funnelImageIfPresent(
  step: string,
  optionId: string,
  opts: { label?: string; tone?: string | null; context?: string | null } = {},
): string | null {
  if (isTextOnlyChip(optionId, opts.label)) return null;
  if (hideCoupleFallback(step, optionId, opts.tone)) return null;
  const src = resolveFunnelImageSrc(step, optionId, opts);
  const rel = assetRel(src);
  if (!FUNNEL_ASSET_FILES.has(rel)) return null;
  if (rel === "shared/surprise.webp") return null;
  if ((opts.tone === "ami" || opts.tone === "autre") && isCoupleDrawnFile(rel)) return null;
  if (
    (opts.tone === "ami" || opts.tone === "autre") &&
    (optionId === "autre" || opts.label === "Autre")
  ) {
    return null;
  }
  return src;
}

export function funnelAssetCovers(step: string, optionId: string, label?: string): boolean {
  const tones = ["couple", "ami", "parent", "enfant", "grands-parents", undefined];
  for (const tone of tones) {
    const src = resolveFunnelImageSrc(step, optionId, { label, tone });
    const rel = assetRel(src);
    if (!FUNNEL_ASSET_FILES.has(rel)) continue;
    if (rel === "shared/surprise.webp" && optionId !== "surprise") continue;
    return true;
  }
  if (optionId === "autre" && FUNNEL_ASSET_FILES.has("shared/autre.webp")) return true;
  return optionId === "surprise" && FUNNEL_ASSET_FILES.has("shared/surprise.webp");
}

/** Variantes `--<contexte>` encore absentes pour les options dessinées en couple adulte. */
export function neededContextVariants(): { step: string; option: string; file: string }[] {
  const rows: { step: string; option: string; file: string }[] = [];
  for (const { step, option } of SHARED_COUPLE_OPTIONS) {
    for (const ctx of CONTEXT_GROUPS) {
      const file = `${step}/${option}--${ctx}.webp`;
      if (!FUNNEL_ASSET_FILES.has(file)) rows.push({ step, option, file });
    }
  }
  return rows;
}
