export const BRAND = {
  name: "Notre Conte de Noël",
  domain: "instatech.fr",
  email: "paul@instatech.fr",
  tagline: "Votre histoire, en conte animé de Noël.",
  promise: "Prêt pour le réveillon.",
  owner: "Paul Laulan",
} as const;

/** Clôture des commandes standard (Europe/Paris). */
export const ORDER_DEADLINE = {
  isoDate: "2026-12-21",
  label: "21 décembre",
  longLabel: "Commandez avant le 21 décembre",
  banner: "Commandez avant le 21 décembre. Prêt pour le réveillon.",
} as const;

export const DELIVERY = {
  isoDate: "2026-12-24",
  label: "24 décembre",
  evening: "le réveillon",
} as const;

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";
