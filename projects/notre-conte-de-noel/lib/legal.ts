/**
 * Identité de l'éditeur — à changer ici seulement.
 * Restent à compléter : régime de TVA, médiateur de la consommation.
 */
export const COMPANY = {
  legalName: "Paul Laulan",
  tradeName: "Notre Conte de Noël",
  forme: "entrepreneur individuel (micro-entrepreneur)",
  adresse: "6 Villa Haussmann, 92130 Issy-les-Moulineaux, France",
  siret: "921 062 188 00013",
  vatNumber: "FR53921062188",
  /** Régime : TVA 20 % ou franchise 293 B — ne pas inventer. */
  vatRegime: "[À COMPLÉTER : TVA 20 % ou « TVA non applicable, art. 293 B du CGI »]",
  publication: "Paul Laulan",
  email: "paul@instatech.fr",
  /** Pas de faux médiateur : coller nom + site après adhésion. */
  mediateur: "[À COMPLÉTER : nom et site du médiateur de la consommation, après adhésion]",
  host: "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA",
  dpo: "paul@instatech.fr",
} as const;

/** @deprecated utiliser COMPANY */
export const COMPANY_PLACEHOLDERS = COMPANY;

export function companyLine(): string {
  return `${COMPANY.legalName}, ${COMPANY.forme}, nom commercial « ${COMPANY.tradeName} »`;
}

export const LEGAL_REQUIRED_PHRASES = [
  "droit de rétractation",
  "biens confectionnés selon les spécifications du consommateur",
  "contenu numérique",
  "film généré par IA",
  "photos",
  "autorité parentale",
  "sous-traitants",
  "hors Union européenne",
  "30 jours",
  "Satisfait ou refait",
] as const;
