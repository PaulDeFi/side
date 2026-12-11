import assert from "node:assert/strict";
import test from "node:test";
import {
  ATTR_COOKIE,
  checkoutMetadata,
  EMPTY_UTM,
  mergeUtm,
  parseAttrCookie,
  parseUtm,
  readStoredAttribution,
  roasByCampaign,
  salesByAttr,
  serializeAttrCookie,
  STRIPE_META_MAX_KEYS,
  STRIPE_META_MAX_VALUE,
} from "./utm.ts";

test("capture les UTM, fbclid, cid / asid / adid", () => {
  const utm = parseUtm(
    "?utm_source=meta&utm_medium=paid&utm_campaign=couple-deadline&utm_content=vid&utm_term=noel&fbclid=abc&cid=111&asid=222&adid=333",
  );
  assert.equal(utm.utm_campaign, "couple-deadline");
  assert.equal(utm.fbclid, "abc");
  assert.equal(utm.cid, "111");
  assert.equal(utm.asid, "222");
  assert.equal(utm.adid, "333");
  assert.match(utm.fbc, /^fb\.1\.\d+\.abc$/);
});

test("cid / asid / adid acceptent les alias Facebook", () => {
  const utm = parseUtm("?campaign_id=c9&adset_id=s9&ad_id=a9");
  assert.equal(utm.cid, "c9");
  assert.equal(utm.asid, "s9");
  assert.equal(utm.adid, "a9");
});

test("merge : un champ vide n'efface pas l'attribution déjà capturée", () => {
  const first = parseUtm("?utm_campaign=couple-deadline&fbclid=abc&adid=333");
  const kept = mergeUtm(first, parseUtm(""));
  assert.equal(kept.utm_campaign, "couple-deadline");
  assert.equal(kept.adid, "333");
});

test("cookie 30 j + localStorage se relisent ensemble", () => {
  const utm = parseUtm("?utm_source=meta&utm_campaign=couple-deadline&fbclid=click");
  const cookie = serializeAttrCookie(utm);
  assert.match(cookie, new RegExp(`^${ATTR_COOKIE}=`));
  assert.match(cookie, /Max-Age=2592000/);
  const fromCookie = parseAttrCookie(`${cookie}; _fbp=fb.1.1.pixel`);
  assert.equal(fromCookie.utm_campaign, "couple-deadline");
  assert.equal(fromCookie.fbp, "fb.1.1.pixel");
  const stored = readStoredAttribution(JSON.stringify(utm), `_fbc=fb.1.2.clid; ${cookie}`);
  assert.equal(stored.utm_campaign, "couple-deadline");
  assert.equal(stored.fbc, "fb.1.2.clid");
});

test("metadata Stripe : ≤ 50 clés, ≤ 500 caractères, orderId présent", () => {
  const long = "x".repeat(800);
  const meta = checkoutMetadata({
    id: "ord-1",
    eventId: "ord-1",
    utm: { ...EMPTY_UTM, utm_campaign: long, fbc: long, adid: "ad-9" },
  });
  assert.equal(meta.orderId, "ord-1");
  assert.equal(meta.eventId, "ord-1");
  assert.equal(meta.adid, "ad-9");
  assert.ok(Object.keys(meta).length <= STRIPE_META_MAX_KEYS);
  for (const value of Object.values(meta)) {
    assert.ok(value.length <= STRIPE_META_MAX_VALUE);
  }
});

test("ROAS par campagne à partir des achats maison", () => {
  const table = roasByCampaign(
    { "couple-deadline": 5000 },
    [
      { amountCents: 4990, utm: { ...EMPTY_UTM, utm_campaign: "couple-deadline" } },
      { amountCents: 1990, utm: { ...EMPTY_UTM, utm_campaign: "couple-deadline" } },
    ],
  );
  assert.equal(table["couple-deadline"].count, 2);
  assert.equal(table["couple-deadline"].revenueCents, 6980);
  assert.ok(Math.abs((table["couple-deadline"].roas ?? 0) - 6980 / 5000) < 1e-9);
});

test("CA par asid / adid", () => {
  const purchases = [
    { amountCents: 3990, utm: { ...EMPTY_UTM, asid: "s1", adid: "a1" } },
    { amountCents: 4990, utm: { ...EMPTY_UTM, asid: "s1", adid: "a2" } },
  ];
  const asid = salesByAttr(purchases, "asid");
  assert.equal(asid[0].key, "s1");
  assert.equal(asid[0].count, 2);
  assert.equal(asid[0].revenueCents, 8980);
  assert.equal(salesByAttr(purchases, "adid").length, 2);
});
