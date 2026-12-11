import { createHmac, timingSafeEqual } from "node:crypto";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const GIFT_MS = 400 * 24 * 60 * 60 * 1000;

function secret(): string {
  return process.env.FILM_TOKEN_SECRET || process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || "";
}

function signPayload(payload: string): string {
  const s = secret();
  if (!s) throw new Error("Secret de jeton film manquant.");
  const mac = createHmac("sha256", s).update(payload).digest("hex");
  return Buffer.from(`${payload}.${mac}`).toString("base64url");
}

function verifiedPayload(token: string | undefined | null): string | null {
  if (!token || !secret()) return null;
  try {
    const raw = Buffer.from(token, "base64url").toString("utf8");
    const lastDot = raw.lastIndexOf(".");
    if (lastDot < 0) return null;
    const payload = raw.slice(0, lastDot);
    const mac = raw.slice(lastDot + 1);
    const expected = createHmac("sha256", secret()).update(payload).digest("hex");
    const a = Buffer.from(mac);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    return payload;
  } catch {
    return null;
  }
}

function parseOrderExp(payload: string): { orderId: string; exp: number } | null {
  const sep = payload.lastIndexOf(".");
  if (sep < 0) return null;
  const orderId = payload.slice(0, sep);
  const exp = Number(payload.slice(sep + 1));
  if (!orderId || !Number.isFinite(exp) || Date.now() > exp) return null;
  return { orderId, exp };
}

/** Jeton HMAC : l'id de commande n'apparaît pas en clair dans l'URL vidéo. */
export function signFilmAccess(orderId: string, exp = Date.now() + WEEK_MS): string {
  return signPayload(`${orderId}.${exp}`);
}

/** Jeton destinataire (cadeau) : distinct du customerToken et du jeton film. */
export function signGiftAccess(orderId: string, exp = Date.now() + GIFT_MS): string {
  return signPayload(`gift.${orderId}.${exp}`);
}

export function verifyFilmAccess(token: string | undefined | null): { orderId: string } | null {
  const payload = verifiedPayload(token);
  if (!payload || payload.startsWith("gift.")) return null;
  const parsed = parseOrderExp(payload);
  return parsed ? { orderId: parsed.orderId } : null;
}

export function verifyGiftAccess(token: string | undefined | null): { orderId: string } | null {
  const payload = verifiedPayload(token);
  if (!payload?.startsWith("gift.")) return null;
  const parsed = parseOrderExp(payload.slice("gift.".length));
  return parsed ? { orderId: parsed.orderId } : null;
}

export function surprisePath(orderId: string): string {
  return `/offrir/surprise?t=${encodeURIComponent(signGiftAccess(orderId))}`;
}

export function recipientFilmPath(orderId: string): string {
  return `/film/${orderId}?t=${encodeURIComponent(signFilmAccess(orderId))}`;
}
