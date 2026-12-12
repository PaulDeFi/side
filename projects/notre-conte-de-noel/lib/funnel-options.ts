import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chipId, funnelAssetCovers } from "./chip-id.ts";
import {
  EYES_CHIPS,
  EXTRA_TRAIT_CHIPS,
  FUNNEL_STEPS,
  HAIR_CHIPS,
  MOOD_LABELS,
  OCCASION_LABELS,
  OCCASIONS,
  PET_BREED_CHIPS,
  PET_COAT_CHIPS,
  PET_KIND_CHIPS,
  RIRE_WHAT_CHIPS,
  RECIPIENT_CHOICES,
  RECIPIENT_LABELS,
  STEPS_WITH_AUTRE,
  chipsFor,
  moodsFor,
  type FunnelStep,
  type RecipientId,
} from "./funnel.ts";

export type FunnelOptionFile = { step: string; option: string; file: string };

const CHIP_STEPS: FunnelStep[] = [
  "duree",
  "univers",
  "doudou",
  "lieu",
  "lieu-detail",
  "histoire",
  "histoire-detail",
  "rire",
  "rire-detail",
  "rire-what",
  "present",
  "present-detail",
  "sentiment",
  "essentiel",
];

function row(step: string, option: string): FunnelOptionFile {
  return { step, option, file: `${step}/${option}.webp` };
}

type LabeledOption = FunnelOptionFile & { label: string };

/** Toutes les paires étape/option pour assets/funnel-illustrations. */
export function funnelOptionManifest(): FunnelOptionFile[] {
  return labeledFunnelOptions().map(({ step, option, file }) => ({ step, option, file }));
}

function labeledFunnelOptions(): LabeledOption[] {
  const seen = new Set<string>();
  const rows: LabeledOption[] = [];
  function add(step: string, label: string) {
    const option = chipId(label);
    const key = `${step}/${option}`;
    if (seen.has(key)) return;
    seen.add(key);
    rows.push({ ...row(step, option), label });
  }

  for (const id of RECIPIENT_CHOICES) add("destinataire", RECIPIENT_LABELS[id]);
  for (const id of OCCASIONS) add("occasion", OCCASION_LABELS[id]);
  for (const mood of moodsFor("enfants")) add("ambiance", MOOD_LABELS[mood]);

  const recipients: Array<RecipientId | null> = [null, ...RECIPIENT_CHOICES];
  for (const recipient of recipients) {
    for (const step of CHIP_STEPS) {
      if (step === "lieu-detail") {
        for (const place of chipsFor("lieu", recipient)) {
          for (const label of chipsFor("lieu-detail", recipient, { place })) add(step, label);
        }
        for (const label of chipsFor("lieu-detail", recipient, {})) add(step, label);
        add(step, "Autre");
        continue;
      }
      for (const label of chipsFor(step, recipient)) add(step, label);
      if (STEPS_WITH_AUTRE.has(step)) add(step, "Autre");
    }
  }
  for (const label of RIRE_WHAT_CHIPS) add("rire-what", label);

  for (const label of HAIR_CHIPS) {
    add("apparence-1", label);
    add("apparence-2", label);
  }
  for (const label of EYES_CHIPS) {
    add("apparence-1", label);
    add("apparence-2", label);
  }
  for (const label of EXTRA_TRAIT_CHIPS) {
    add("apparence-1", label);
    add("apparence-2", label);
  }
  for (const label of PET_KIND_CHIPS) add("autres", label);
  for (const label of PET_BREED_CHIPS) add("autres", label);
  for (const label of PET_COAT_CHIPS) add("autres", label);

  for (const step of FUNNEL_STEPS) {
    if (STEPS_WITH_AUTRE.has(step)) add(step, "Autre");
  }

  return rows;
}

export function missingFunnelImages(): FunnelOptionFile[] {
  const root = join(dirname(fileURLToPath(import.meta.url)), "../public/funnel");
  return labeledFunnelOptions()
    .filter((row) => !funnelAssetCovers(row.step, row.option, row.label) && !existsSync(join(root, row.file)))
    .map(({ step, option, file }) => ({ step, option, file }));
}
