export type Utm = {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  fbclid: string;
};

export const EMPTY_UTM: Utm = {
  utm_source: "",
  utm_medium: "",
  utm_campaign: "",
  utm_content: "",
  utm_term: "",
  fbclid: "",
};

export function parseUtm(search: string): Utm {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const pick = (key: keyof Utm) => (params.get(key) || "").slice(0, 200);
  return {
    utm_source: pick("utm_source"),
    utm_medium: pick("utm_medium"),
    utm_campaign: pick("utm_campaign"),
    utm_content: pick("utm_content"),
    utm_term: pick("utm_term"),
    fbclid: pick("fbclid"),
  };
}

export function hasUtm(utm: Utm): boolean {
  return Object.values(utm).some((v) => v.length > 0);
}

export function mergeUtm(existing: Utm, incoming: Utm): Utm {
  if (!hasUtm(incoming)) return existing;
  return { ...EMPTY_UTM, ...incoming };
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
