import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "ncdn_admin";

function secret(): string {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || "";
}

export function signAdminToken(at = Date.now()): string {
  const s = secret();
  if (!s) throw new Error("ADMIN_SESSION_SECRET ou ADMIN_PASSWORD manquant.");
  const payload = String(at);
  const mac = createHmac("sha256", s).update(payload).digest("hex");
  return `${payload}.${mac}`;
}

export function verifyAdminToken(token: string | undefined): boolean {
  if (!token || !secret()) return false;
  const [payload, mac] = token.split(".");
  if (!payload || !mac) return false;
  const expected = createHmac("sha256", secret()).update(payload).digest("hex");
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  if (!timingSafeEqual(a, b)) return false;
  const age = Date.now() - Number(payload);
  return Number.isFinite(age) && age >= 0 && age < 1000 * 60 * 60 * 12;
}

export function passwordOk(password: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function isAdminRequest(): Promise<boolean> {
  const jar = await cookies();
  return verifyAdminToken(jar.get(COOKIE)?.value);
}

export { COOKIE as ADMIN_COOKIE };
