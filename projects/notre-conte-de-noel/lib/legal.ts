import { contactEmail } from "./brand.ts";

/**
 * Identité de l'éditeur — à changer ici seulement.
 * Médiateur : mention neutre tant qu'aucune adhésion n'est faite.
 */

export const COMPANY = {
  legalName: "Paul Laulan",
  tradeName: "Notre Conte de Noël",
  forme: "micro-entrepreneur (profession libérale non réglementée)",
  adresse: "6 Villa Haussmann, 92130 Issy-les-Moulineaux, France",
  siret: "921 062 188 00013",
  vatNumber: "FR53921062188",
  vatRegime: "Assujetti à la TVA, TVA 20 %, n° FR53921062188",
  vatIncluded: "TVA 20 % incluse",
  publication: "Paul Laulan",
  get email() {
    return contactEmail();
  },
  /** Pas de nom inventé : coller nom + site après adhésion. */
  get mediateur() {
    return `Médiateur de la consommation : en cours de désignation, nous contacter à ${contactEmail()}`;
  },
  host: "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA",
  get dpo() {
    return contactEmail();
  },
};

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
