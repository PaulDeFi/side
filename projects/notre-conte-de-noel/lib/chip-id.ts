/** Identifiant stable pour /funnel/<étape>/<option>.webp (branche assets/funnel-illustrations). */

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
  Surprise: "surprise",
  "Aimé(e)": "aime",
  "Fier / fière": "fier",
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
