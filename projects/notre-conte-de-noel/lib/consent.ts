export type CookieChoice = "essential" | "all" | null;

export function parseCookieChoice(value: string | undefined | null): CookieChoice {
  if (value === "essential" || value === "all") return value;
  return null;
}

export function marketingAllowed(choice: CookieChoice): boolean {
  return choice === "all";
}

export const PHOTO_RETENTION_DAYS = Number(process.env.PHOTO_RETENTION_DAYS || 30);
export const FILM_RETENTION_DAYS = Number(process.env.FILM_RETENTION_DAYS || 365);

export const CONSENT_COPY = {
  photo:
    "Cette photo sert uniquement à dessiner les personnages de votre film. Elle n'est pas publiée. Elle est effacée au plus tard 30 jours après la livraison, ou 7 jours après un aperçu sans commande, ou sur demande.",
  child:
    "Je suis titulaire de l'autorité parentale, ou j'ai l'autorisation d'envoyer le prénom et, le cas échéant, la photo de cet enfant.",
  rights: "J'ai le droit d'envoyer cette photo (droit à l'image des personnes qui y figurent).",
  previewEmail:
    "Je veux recevoir l'affiche de mon film à cette adresse. C'est un e-mail lié à ma demande, pas une newsletter.",
  reminders:
    "Vous pouvez m'envoyer jusqu'à 4 rappels avant le 21 décembre (3 relances, puis un dernier avant la clôture). Case non cochée : aucun rappel. Lien de désinscription dans chaque message.",
} as const;
