const SCHEME = /^[a-z][a-z\d+.-]*:\/\//i;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_INPUT = 2048;
const BLOCKED_TAIL = new Set(["localhost", "local", "internal", "invalid", "localdomain"]);
const IPV4_PREFIX = /^(?:\d{1,3}\.){3}\d{1,3}(?:\.|$)/;

const missingMessage = "L’audit n’est pas encore prêt.";
const invalidMessage = "Indiquez un site web.";

export type AuditSite = {
  readonly slug: string;
  readonly site: string;
};

export type AuditLookup =
  | {
      readonly status: "found";
      readonly slug: string;
      readonly href: string;
    }
  | {
      readonly status: "missing";
      readonly message: string;
    }
  | {
      readonly status: "invalid";
      readonly message: string;
    };

export function normalizeDomain(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_INPUT) return null;

  const candidate = SCHEME.test(trimmed)
    ? trimmed
    : `https://${trimmed.replace(/^\/\//, "")}`;

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return null;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") return null;

  let host = url.hostname.toLowerCase();
  while (host.endsWith(".")) host = host.slice(0, -1);
  if (host.startsWith("www.")) host = host.slice(4);

  if (host.length > 253 || !/^[a-z0-9.-]+$/.test(host)) return null;
  if (!host.includes(".") || host.startsWith(".") || host.includes("..") || IPV4_PREFIX.test(host)) {
    return null;
  }

  const labels = host.split(".");
  if (
    labels.some(
      (label) =>
        label.length === 0 ||
        label.length > 63 ||
        label.startsWith("-") ||
        label.endsWith("-"),
    )
  ) {
    return null;
  }

  const tld = labels[labels.length - 1];
  if (!tld || tld.length < 2 || !/[a-z]/.test(tld) || BLOCKED_TAIL.has(tld)) return null;

  return host;
}

export function lookupAudit(website: string, sites: readonly AuditSite[]): AuditLookup {
  const domain = normalizeDomain(website);
  if (!domain) return { status: "invalid", message: invalidMessage };

  const found = sites.find((site) => normalizeDomain(site.site) === domain);
  if (!found || !SLUG.test(found.slug)) {
    return { status: "missing", message: missingMessage };
  }

  return {
    status: "found",
    slug: found.slug,
    href: `/audits/${found.slug}`,
  };
}
