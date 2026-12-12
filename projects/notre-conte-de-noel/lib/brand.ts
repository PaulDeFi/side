export const BRAND = {
  name: "Notre Conte de Noël",
  domain: "instatech.fr",
  email: "paul@instatech.fr",
  tagline: "Votre propre conte de Noël. Vous en êtes les héros.",
  promise: "Prêt pour le réveillon.",
  owner: "Paul Laulan",
} as const;

/** Clôture des commandes standard (Europe/Paris). */
export const ORDER_DEADLINE = {
  isoDate: "2026-12-21",
  timeLabel: "23 h 59",
  label: "21 décembre",
  longLabel: "Commandez avant le 21 décembre, 23 h 59",
  banner: "Commandez avant le 21 décembre, 23 h 59. Livraison avant midi le 24.",
} as const;

/** Le client a 24 h pour valider le scénario (pas 12 h). */
export const SCENARIO_VALIDATION = {
  hours: 24,
  label: "24 h",
} as const;

/** Express seulement les 22 et 23 décembre, selon la capacité. */
export const EXPRESS_WINDOW = {
  fromLabel: "22 décembre",
  toLabel: "23 décembre",
  hours: 3,
  pitch:
    "Livraison en 3 h après validation du scénario, seulement les 22 et 23 décembre, selon la capacité.",
} as const;

export const DELIVERY = {
  isoDate: "2026-12-24",
  timeLabel: "12 h",
  label: "24 décembre",
  noonLabel: "avant le 24 décembre à 12 h",
  evening: "le réveillon",
} as const;

export const GUARANTEE = {
  label: "Satisfait ou refait, sinon remboursé",
  afterDays: 14,
  freeScenarioRetouches: 1,
  retouchLabel: "1 retouche gratuite du scénario",
} as const;

export const PHOTO_RETENTION = {
  daysAfterDelivery: 30,
  label: "30 jours après la livraison",
} as const;

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";
