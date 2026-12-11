import { EXPRESS_WINDOW, ORDER_DEADLINE } from "./brand.ts";

const PARIS = "Europe/Paris";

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
  const close = Date.parse(`${ORDER_DEADLINE.isoDate}T23:59:59+01:00`);
  return at.getTime() <= close;
}

/** Express 3 h : uniquement les 22 et 23 décembre, heure de Paris. */
export function isExpressOpen(at = new Date()): boolean {
  const day = parisYmd(at);
  return day === "2026-12-22" || day === "2026-12-23";
}

export function canAcceptOrder(at = new Date(), express: boolean): { ok: true } | { ok: false; error: string } {
  if (express) {
    if (!isExpressOpen(at)) {
      return {
        ok: false,
        error: `L'Express n'est ouvert que les ${EXPRESS_WINDOW.fromLabel} et ${EXPRESS_WINDOW.toLabel}, selon la capacité.`,
      };
    }
    return { ok: true };
  }
  if (!isStandardOpen(at)) {
    if (isExpressOpen(at)) {
      return {
        ok: false,
        error: "La commande standard est close. Les 22 et 23 décembre, seule l'option Express (3 h) reste possible.",
      };
    }
    return {
      ok: false,
      error: `Les commandes sont closes depuis le ${ORDER_DEADLINE.label} à ${ORDER_DEADLINE.timeLabel}.`,
    };
  }
  return { ok: true };
}

export const EXPRESS_HELP = EXPRESS_WINDOW.pitch;
