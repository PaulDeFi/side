export type DurationId = "90" | "120" | "180";
export type ExtraId = "song" | "book" | "letter" | "extraPerson" | "express";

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
    pitch: "Un conte court, à regarder avant le dessert.",
  },
  "120": {
    id: "120",
    minutesLabel: "2 min",
    seconds: 120,
    priceCents: 4990,
    pitch: "Le format confortable : assez de place pour deux souvenirs.",
  },
  "180": {
    id: "180",
    minutesLabel: "3 min",
    seconds: 180,
    priceCents: 5990,
    featured: true,
    pitch: "Le plus complet : plusieurs scènes, la dédicace, le générique.",
  },
};

export const EXTRAS: Record<ExtraId, ExtraOffer> = {
  song: {
    id: "song",
    label: "Chanson au générique",
    priceCents: 1990,
    pitch: "Une chanson avec vos prénoms, en fichier MP3.",
  },
  book: {
    id: "book",
    label: "Livre illustré PDF",
    priceCents: 1290,
    pitch: "Le même conte en pages à imprimer ou à envoyer.",
  },
  letter: {
    id: "letter",
    label: "Lettre lue par la narratrice",
    priceCents: 790,
    pitch: "Quelques phrases de vous, dites à la fin du film.",
  },
  extraPerson: {
    id: "extraPerson",
    label: "Personne supplémentaire",
    priceCents: 390,
    pitch: "Au-delà de deux personnages inclus.",
  },
  express: {
    id: "express",
    label: "Express",
    priceCents: 990,
    pitch: "Livraison en 3 h après validation du scénario, seulement les 22 et 23 décembre, selon la capacité.",
  },
};

/** Pré-sélection calquée sur le concurrent (durée la plus longue), sans dire « le plus choisi ». */
export const DEFAULT_DURATION: DurationId = "180";

export function euros(cents: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(cents / 100);
}

export function computeTotalCents(
  duration: DurationId,
  extras: Partial<Record<ExtraId, boolean>>,
): number {
  let total = DURATIONS[duration].priceCents;
  for (const id of Object.keys(EXTRAS) as ExtraId[]) {
    if (extras[id]) total += EXTRAS[id].priceCents;
  }
  return total;
}

export function lineItems(
  duration: DurationId,
  extras: Partial<Record<ExtraId, boolean>>,
): { name: string; amountCents: number }[] {
  const items = [
    {
      name: `Conte animé ${DURATIONS[duration].minutesLabel}`,
      amountCents: DURATIONS[duration].priceCents,
    },
  ];
  for (const id of Object.keys(EXTRAS) as ExtraId[]) {
    if (extras[id]) {
      items.push({ name: EXTRAS[id].label, amountCents: EXTRAS[id].priceCents });
    }
  }
  return items;
}

/** Coût IA central (USD) d'après models.md, 11/12/2026. */
export const ESTIMATED_IA_COST_USD: Record<DurationId, number> = {
  "90": 15.5,
  "120": 20,
  "180": 29.5,
};
