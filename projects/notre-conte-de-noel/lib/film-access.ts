import { createHmac, timingSafeEqual } from "node:crypto";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function secret(): string {
  return process.env.FILM_TOKEN_SECRET || process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || "";
}

/** Jeton HMAC : l'id de commande n'apparaît pas en clair dans l'URL vidéo. */
export function signFilmAccess(orderId: string, exp = Date.now() + WEEK_MS): string {
  const s = secret();
  if (!s) throw new Error("Secret de jeton film manquant.");
  const payload = `${orderId}.${exp}`;
  const mac = createHmac("sha256", s).update(payload).digest("hex");
  return Buffer.from(`${payload}.${mac}`).toString("base64url");
}

export function verifyFilmAccess(token: string | undefined | null): { orderId: string } | null {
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
    const sep = payload.lastIndexOf(".");
    if (sep < 0) return null;
    const orderId = payload.slice(0, sep);
    const exp = Number(payload.slice(sep + 1));
    if (!orderId || !Number.isFinite(exp) || Date.now() > exp) return null;
    return { orderId };
  } catch {
    return null;
  }
}
