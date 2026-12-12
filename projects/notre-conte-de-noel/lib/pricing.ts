import { showUpsells } from "./flags.ts";

export type DurationId = "90" | "120" | "180" | "pack";
export type ExtraId = "song" | "book" | "letter" | "extraPerson" | "express";
export type ProductKind = "film" | "voucher" | "pack";

export type DurationOffer = {
  id: DurationId;
  minutesLabel: string;
  seconds: number;
  priceCents: number;
  featured?: boolean;
  pitch: string;
};

export type ExtraOffer = {
  id: ExtraId;
  label: string;
  priceCents: number;
  pitch: string;
};

/** Prix TTC en centimes d'euro. Pas de prix barré : règle Omnibus. */
export const DURATIONS: Record<DurationId, DurationOffer> = {
  "90": {
    id: "90",
    minutesLabel: "1 min 30",
    seconds: 90,
    priceCents: 3990,
    pitch: "Vous le regardez avant le dessert.",
  },
  "120": {
    id: "120",
    minutesLabel: "2 min",
    seconds: 120,
    priceCents: 4990,
    pitch: "Vous y tenez deux souvenirs, confortablement.",
  },
  "180": {
    id: "180",
    minutesLabel: "3 min",
    seconds: 180,
    priceCents: 5990,
    featured: true,
    pitch: "Nous tenons plusieurs scènes, votre dédicace, le générique.",
  },
  pack: {
    id: "pack",
    minutesLabel: "Le conte complet",
    seconds: 180,
    priceCents: 7990,
    pitch: "Vous recevez le film de 3 min, le livre illustré et la chanson au générique.",
  },
};

export const FILM_DURATIONS: DurationId[] = ["90", "120", "180"];

/** Durées affichées. Pack seulement si NEXT_PUBLIC_SHOW_UPSELLS. */
export function visibleDurations(): DurationId[] {
  return showUpsells() ? [...FILM_DURATIONS, "pack"] : [...FILM_DURATIONS];
}

export const EXTRAS: Record<ExtraId, ExtraOffer> = {
  song: {
    id: "song",
    label: "Chanson au générique",
    priceCents: 1990,
    pitch: "Nous composons une chanson avec vos prénoms, en fichier MP3.",
  },
  book: {
    id: "book",
    label: "Livre illustré PDF",
    priceCents: 1290,
    pitch: "Vous imprimez ou envoyez le même conte en pages.",
  },
  letter: {
    id: "letter",
    label: "Lettre lue par la narratrice",
    priceCents: 790,
    pitch: "La narratrice lit vos phrases à la fin du film.",
  },
  extraPerson: {
    id: "extraPerson",
    label: "Enfant supplémentaire",
    priceCents: 490,
    pitch: "Vous ajoutez un enfant de plus dans le conte.",
  },
  express: {
    id: "express",
    label: "Express",
    priceCents: 990,
    pitch: "Nous livrons en 3 h après que vous validez le scénario, seulement les 22 et 23 décembre, selon la capacité.",
  },
};

/** Bon cadeau : le destinataire crée le film avant la clôture du 21 décembre. */
export const VOUCHER = {
  id: "voucher" as const,
  label: "Bon cadeau Notre Conte de Noël",
  priceCents: 5990,
  usableUntil: "2026-12-21",
  pitch:
    "Vous offrez maintenant. Le destinataire crée le film avant le 21 décembre, 23 h 59.",
};

/** Pré-sélection calquée sur le concurrent (durée la plus longue), sans dire « le plus choisi ». */
export const DEFAULT_DURATION: DurationId = "180";

export const EMPTY_EXTRAS: Record<ExtraId, boolean> = {
  song: false,
  book: false,
  letter: false,
  extraPerson: false,
  express: false,
};

/** Pré-coche chanson / livre seulement si le questionnaire a un oui explicite. */
export function extrasFromQuestionnaire(
  extras: Partial<Record<ExtraId, boolean>> | undefined,
  opts?: { expressPreselect?: boolean },
): Record<ExtraId, boolean> {
  return {
    ...EMPTY_EXTRAS,
    song: extras?.song === true,
    book: extras?.book === true,
    express: Boolean(opts?.expressPreselect),
  };
}

export function euros(cents: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(cents / 100);
}

export function extraPersonCount(extras: Partial<Record<ExtraId, boolean>>, extraKids = 0): number {
  if (extraKids > 0) return extraKids;
  return extras.extraPerson ? 1 : 0;
}

export function computeTotalCents(
  duration: DurationId,
  extras: Partial<Record<ExtraId, boolean>>,
  extraKids = 0,
): number {
  if (duration === "pack") {
    let total = DURATIONS.pack.priceCents;
    const kids = extraPersonCount(extras, extraKids);
    if (kids) total += kids * EXTRAS.extraPerson.priceCents;
    if (extras.letter) total += EXTRAS.letter.priceCents;
    if (extras.express) total += EXTRAS.express.priceCents;
    return total;
  }
  let total = DURATIONS[duration].priceCents;
  for (const id of Object.keys(EXTRAS) as ExtraId[]) {
    if (id === "extraPerson") {
      total += extraPersonCount(extras, extraKids) * EXTRAS.extraPerson.priceCents;
      continue;
    }
    if (extras[id]) total += EXTRAS[id].priceCents;
  }
  return total;
}

export function lineItems(
  duration: DurationId,
  extras: Partial<Record<ExtraId, boolean>>,
  extraKids = 0,
): { name: string; amountCents: number }[] {
  const items = [
    {
      name: duration === "pack" ? DURATIONS.pack.minutesLabel : `Conte animé ${DURATIONS[duration].minutesLabel}`,
      amountCents: DURATIONS[duration].priceCents,
    },
  ];
  const kids = extraPersonCount(extras, extraKids);
  if (kids) {
    items.push({
      name: kids > 1 ? `${EXTRAS.extraPerson.label} × ${kids}` : EXTRAS.extraPerson.label,
      amountCents: kids * EXTRAS.extraPerson.priceCents,
    });
  }
  for (const id of Object.keys(EXTRAS) as ExtraId[]) {
    if (id === "extraPerson") continue;
    if (duration === "pack" && (id === "song" || id === "book")) continue;
    if (extras[id]) {
      items.push({ name: EXTRAS[id].label, amountCents: EXTRAS[id].priceCents });
    }
  }
  return items;
}

export function voucherLineItem(): { name: string; amountCents: number }[] {
  return [{ name: VOUCHER.label, amountCents: VOUCHER.priceCents }];
}

/** Coût IA central (USD) d'après models.md, 11/12/2026. */
export const ESTIMATED_IA_COST_USD: Record<DurationId, number> = {
  "90": 15.5,
  "120": 20,
  "180": 29.5,
  pack: 32,
};
