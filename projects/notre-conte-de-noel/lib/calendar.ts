import { EXPRESS_WINDOW, ORDER_DEADLINE } from "./brand.ts";
import { showUpsells } from "./flags.ts";

const PARIS = "Europe/Paris";

export const CLOSED_BANNER = "Commandes closes pour Noël";
export const CLOSED_ERROR = "Commandes closes pour Noël.";

/** Instant de clôture : 21/12 23:59:59 Paris. Dès le 22 à 00:00, le funnel est clos. */
export function standardCloseAt(): number {
  return Date.parse(`${ORDER_DEADLINE.isoDate}T23:59:59+01:00`);
}

export function parisYmd(at: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: PARIS,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(at);
}

/** Commande standard : jusqu'au 21/12 23:59 heure de Paris. */
export function isStandardOpen(at = new Date()): boolean {
  return at.getTime() <= standardCloseAt();
}

/** Express masqué : le funnel ferme le 22/12 00:00. Express visible : encore ouvert les 22–23. */
export function isFunnelClosed(at = new Date()): boolean {
  if (showUpsells() && isExpressOpen(at)) return false;
  return !isStandardOpen(at);
}

/** Express 3 h : uniquement les 22 et 23 décembre, heure de Paris. */
export function isExpressOpen(at = new Date()): boolean {
  const day = parisYmd(at);
  return day === "2026-12-22" || day === "2026-12-23";
}

export function canAcceptOrder(at = new Date(), express: boolean): { ok: true } | { ok: false; error: string } {
  if (showUpsells() && express) {
    if (!isExpressOpen(at)) {
      return {
        ok: false,
        error: `L'Express n'est ouvert que les ${EXPRESS_WINDOW.fromLabel} et ${EXPRESS_WINDOW.toLabel}, selon la capacité.`,
      };
    }
    return { ok: true };
  }
  if (!isStandardOpen(at)) {
    if (showUpsells() && isExpressOpen(at)) {
      return {
        ok: false,
        error: "La commande standard est close. Les 22 et 23 décembre, seule l'option Express (3 h) reste possible.",
      };
    }
    return { ok: false, error: CLOSED_ERROR };
  }
  return { ok: true };
}

export const EXPRESS_HELP = EXPRESS_WINDOW.pitch;

/** Le supplément Express n'entre dans le total que les 22 et 23 décembre. */
export function expressIsChargeable(at = new Date()): boolean {
  return isExpressOpen(at);
}

/** Standard close : Express est la seule voie, donc pré-coché. */
export function expressShouldPreselect(at = new Date()): boolean {
  return !isStandardOpen(at) && isExpressOpen(at);
}

export function expressOfferCopy(at = new Date()): { banner: string | null; hint: string; chargeable: boolean } {
  if (expressShouldPreselect(at)) {
    return {
      banner:
        "La commande standard est close. L'Express (3 h, 9,90 €) est pré-coché : c'est la seule option jusqu'au 23 décembre.",
      hint: `Seul l'Express reste possible les ${EXPRESS_WINDOW.fromLabel} et ${EXPRESS_WINDOW.toLabel}.`,
      chargeable: true,
    };
  }
  if (isExpressOpen(at)) {
    return {
      banner: null,
      hint: `Livraison en 3 h, ${EXPRESS_WINDOW.fromLabel} et ${EXPRESS_WINDOW.toLabel} seulement, selon la capacité.`,
      chargeable: true,
    };
  }
  return {
    banner: null,
    hint: `L'Express n'est ouvert que les ${EXPRESS_WINDOW.fromLabel} et ${EXPRESS_WINDOW.toLabel} (9,90 €). Avant ces dates, l'option n'est pas active et n'entre pas dans le total.`,
    chargeable: false,
  };
}
