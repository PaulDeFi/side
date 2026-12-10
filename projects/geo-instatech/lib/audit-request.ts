import { appendFile } from "node:fs/promises";
import path from "node:path";
import { normalizeDomain } from "./audit-lookup.ts";

const SITE_MESSAGE = "Indiquez un site web.";
const EMAIL_MESSAGE = "Indiquez un e-mail.";

export type AuditRequest = {
  readonly site: string;
  readonly email: string;
};

export function parseAuditRequest(
  payload: unknown,
): { readonly ok: true; readonly request: AuditRequest } | { readonly ok: false; readonly message: string } {
  if (typeof payload !== "object" || payload === null) {
    return { ok: false, message: SITE_MESSAGE };
  }
  const website = "website" in payload && typeof payload.website === "string" ? payload.website : "";
  const email = "email" in payload && typeof payload.email === "string" ? payload.email : "";
  const site = normalizeDomain(website);
  if (!site) return { ok: false, message: SITE_MESSAGE };
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) return { ok: false, message: EMAIL_MESSAGE };
  return { ok: true, request: { site, email: normalizedEmail } };
}

export function formatDemande(request: AuditRequest, at: Date): string {
  return [
    `## ${at.toISOString()}`,
    `- Site : ${request.site}`,
    `- E-mail : ${request.email}`,
    "- Audit : ce que répondent ChatGPT, Claude et Google, et si le site se laisse lire.",
    "",
    "",
  ].join("\n");
}

export async function appendAuditRequest(
  dir: string,
  request: AuditRequest,
  at: Date,
): Promise<void> {
  await appendFile(path.join(dir, "demandes.md"), formatDemande(request, at), "utf8");
}

function normalizeEmail(value: string): string | null {
  const email = value.trim().toLowerCase();
  if (email.length < 6 || email.length > 254 || /[\s<>]/.test(email)) return null;
  const at = email.lastIndexOf("@");
  if (at < 1 || at !== email.indexOf("@")) return null;
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)) return null;
  if (!normalizeDomain(domain)) return null;
  return email;
}
