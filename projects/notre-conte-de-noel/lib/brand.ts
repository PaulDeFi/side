export const DEFAULT_CONTACT_EMAIL = "paul@contedenoel.fr";
export const DEFAULT_SITE_DOMAIN = "contedenoel.fr";
export const DEFAULT_SITE_URL = "https://www.contedenoel.fr";

/**
 * Adresse affichée (footer, mails, pages légales).
 * Client : NEXT_PUBLIC_CONTACT_EMAIL. Serveur : EMAIL_REPLY_TO aussi.
 */
export function contactEmail(env: NodeJS.ProcessEnv = process.env): string {
  const publicAddr = env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();
  if (publicAddr) return publicAddr;
  const replyTo = env.EMAIL_REPLY_TO?.trim();
  if (replyTo) return replyTo;
  return DEFAULT_CONTACT_EMAIL;
}

export const BRAND = {
  name: "Notre Conte de Noël",
  domain: DEFAULT_SITE_DOMAIN,
  get email() {
    return contactEmail();
  },
  tagline: "Votre propre conte de Noël. Vous en êtes les héros.",
  promise: "Prêt pour le réveillon.",
  owner: "Paul Laulan",
};

/** Promesse affichée dès le funnel et au checkout. */
export const FILM_PROMISE = {
  delivery: "Vous recevez votre film sous 24 h",
  retouch: "Une retouche incluse",
  banner: "Vous recevez votre film sous 24 h · Une retouche incluse",
} as const;

/** Clôture des commandes standard (Europe/Paris). */
export const ORDER_DEADLINE = {
  isoDate: "2026-12-21",
  timeLabel: "23 h 59",
  label: "21 décembre",
  longLabel: "Commandez avant le 21 décembre, 23 h 59",
  banner: "Commandez avant le 21 décembre, 23 h 59. Vous recevez votre film sous 24 h.",
} as const;

/** Délai de livraison du film (pas le temps de relire un scénario). */
export const FILM_DELIVERY_HOURS = 24;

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
  retouchLabel: "1 retouche incluse",
} as const;

export const PHOTO_RETENTION = {
  daysAfterDelivery: 30,
  previewDays: 7,
  label: "30 jours après la livraison",
  previewLabel: "7 jours si vous n'avez pas commandé",
} as const;

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || DEFAULT_SITE_URL;
