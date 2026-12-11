export const ATTR_COOKIE = "ncdn_attr";
export const ATTR_MAX_AGE = 60 * 60 * 24 * 30;
export const STRIPE_META_MAX_KEYS = 50;
export const STRIPE_META_MAX_VALUE = 500;

export type Utm = {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  fbclid: string;
  cid: string;
  asid: string;
  adid: string;
  fbp: string;
  fbc: string;
};

export const EMPTY_UTM: Utm = {
  utm_source: "",
  utm_medium: "",
  utm_campaign: "",
  utm_content: "",
  utm_term: "",
  fbclid: "",
  cid: "",
  asid: "",
  adid: "",
  fbp: "",
  fbc: "",
};

const KEYS = Object.keys(EMPTY_UTM) as (keyof Utm)[];

function clip(value: string, max = 500): string {
  return value.trim().slice(0, max);
}

export function normalizeUtm(raw: unknown): Utm {
  const o = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const pick = (key: keyof Utm) => clip(String(o[key] ?? ""));
  return {
    utm_source: pick("utm_source"),
    utm_medium: pick("utm_medium"),
    utm_campaign: pick("utm_campaign"),
    utm_content: pick("utm_content"),
    utm_term: pick("utm_term"),
    fbclid: pick("fbclid"),
    cid: pick("cid"),
    asid: pick("asid"),
    adid: pick("adid"),
    fbp: pick("fbp"),
    fbc: pick("fbc"),
  };
}

export function parseUtm(search: string): Utm {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const first = (...names: string[]) => {
    for (const name of names) {
      const v = params.get(name);
      if (v) return clip(v);
    }
    return "";
  };
  const utm = normalizeUtm({
    utm_source: first("utm_source"),
    utm_medium: first("utm_medium"),
    utm_campaign: first("utm_campaign"),
    utm_content: first("utm_content"),
    utm_term: first("utm_term"),
    fbclid: first("fbclid"),
    cid: first("cid", "campaign_id"),
    asid: first("asid", "adset_id"),
    adid: first("adid", "ad_id"),
  });
  if (utm.fbclid && !utm.fbc) utm.fbc = fbcFromFbclid(utm.fbclid);
  return utm;
}

export function fbcFromFbclid(fbclid: string, now = Date.now()): string {
  const id = clip(fbclid);
  if (!id) return "";
  return clip(`fb.1.${Math.floor(now / 1000)}.${id}`);
}

export function hasUtm(utm: Utm): boolean {
  return KEYS.some((key) => utm[key].length > 0);
}

/** Les champs vides n'écrasent pas ; un nouveau clic (valeur non vide) met à jour le champ. */
export function mergeUtm(existing: Utm, incoming: Partial<Utm> | Utm): Utm {
  const out = normalizeUtm(existing);
  const next = normalizeUtm(incoming);
  for (const key of KEYS) {
    if (next[key]) out[key] = next[key];
  }
  if (out.fbclid && !out.fbc) out.fbc = fbcFromFbclid(out.fbclid);
  return out;
}

export function cookieValue(header: string, name: string): string {
  for (const part of header.split(";")) {
    const trimmed = part.trim();
    const eq = trimmed.indexOf("=");
    if (eq < 0) continue;
    if (trimmed.slice(0, eq) === name) {
      try {
        return decodeURIComponent(trimmed.slice(eq + 1));
      } catch {
        return trimmed.slice(eq + 1);
      }
    }
  }
  return "";
}

export function parseAttrCookie(header: string): Utm {
  const raw = cookieValue(header, ATTR_COOKIE);
  if (!raw) {
    return normalizeUtm({
      fbp: cookieValue(header, "_fbp"),
      fbc: cookieValue(header, "_fbc"),
    });
  }
  try {
    return mergeUtm(normalizeUtm(JSON.parse(raw)), {
      fbp: cookieValue(header, "_fbp"),
      fbc: cookieValue(header, "_fbc"),
    });
  } catch {
    return EMPTY_UTM;
  }
}

export function serializeAttrCookie(utm: Utm, secure = false): string {
  const payload = encodeURIComponent(JSON.stringify(utm));
  return `${ATTR_COOKIE}=${payload}; Path=/; Max-Age=${ATTR_MAX_AGE}; SameSite=Lax${secure ? "; Secure" : ""}`;
}

export function readStoredAttribution(localStorageValue: string | null, cookieHeader: string): Utm {
  let fromLs = EMPTY_UTM;
  if (localStorageValue) {
    try {
      fromLs = normalizeUtm(JSON.parse(localStorageValue));
    } catch {
      fromLs = EMPTY_UTM;
    }
  }
  const merged = mergeUtm(parseAttrCookie(cookieHeader), fromLs);
  return mergeUtm(merged, {
    fbp: cookieValue(cookieHeader, "_fbp"),
    fbc: cookieValue(cookieHeader, "_fbc"),
  });
}

export type PurchaseRow = {
  amountCents: number;
  utm: Utm;
};

export function roasByCampaign(
  spendCentsByCampaign: Record<string, number>,
  purchases: PurchaseRow[],
): Record<string, { revenueCents: number; spendCents: number; roas: number | null; count: number }> {
  const out: Record<
    string,
    { revenueCents: number; spendCents: number; roas: number | null; count: number }
  > = {};
  for (const [campaign, spend] of Object.entries(spendCentsByCampaign)) {
    out[campaign] = { revenueCents: 0, spendCents: spend, roas: spend > 0 ? 0 : null, count: 0 };
  }
  for (const p of purchases) {
    const key = p.utm.utm_campaign || "(none)";
    if (!out[key]) out[key] = { revenueCents: 0, spendCents: 0, roas: null, count: 0 };
    out[key].revenueCents += p.amountCents;
    out[key].count += 1;
    out[key].roas = out[key].spendCents > 0 ? out[key].revenueCents / out[key].spendCents : null;
  }
  return out;
}

export type AttrKey = "utm_campaign" | "asid" | "adid";

export function salesByAttr(
  purchases: PurchaseRow[],
  key: AttrKey,
): { key: string; count: number; revenueCents: number }[] {
  const map = new Map<string, { count: number; revenueCents: number }>();
  for (const p of purchases) {
    const label = p.utm[key] || "(none)";
    const prev = map.get(label) ?? { count: 0, revenueCents: 0 };
    prev.count += 1;
    prev.revenueCents += p.amountCents;
    map.set(label, prev);
  }
  return [...map.entries()]
    .map(([k, v]) => ({ key: k, ...v }))
    .sort((a, b) => b.revenueCents - a.revenueCents);
}

export function checkoutMetadata(order: { id: string; eventId: string; utm: Utm }): Record<string, string> {
  const entries: [string, string][] = [
    ["orderId", order.id],
    ["eventId", order.eventId],
    ["utm_source", order.utm.utm_source],
    ["utm_medium", order.utm.utm_medium],
    ["utm_campaign", order.utm.utm_campaign],
    ["utm_content", order.utm.utm_content],
    ["utm_term", order.utm.utm_term],
    ["fbclid", order.utm.fbclid],
    ["cid", order.utm.cid],
    ["asid", order.utm.asid],
    ["adid", order.utm.adid],
    ["fbp", order.utm.fbp],
    ["fbc", order.utm.fbc],
  ];
  const out: Record<string, string> = {};
  for (const [k, v] of entries) {
    if (!v) continue;
    out[k] = v.slice(0, STRIPE_META_MAX_VALUE);
    if (Object.keys(out).length >= STRIPE_META_MAX_KEYS) break;
  }
  return out;
}
