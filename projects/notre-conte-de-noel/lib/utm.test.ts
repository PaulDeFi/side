import assert from "node:assert/strict";
import test from "node:test";
import { parseUtm, roasByCampaign, EMPTY_UTM } from "./utm.ts";

test("capture les UTM et fbclid", () => {
  const utm = parseUtm("?utm_source=meta&utm_medium=paid&utm_campaign=couple-deadline&fbclid=abc");
  assert.equal(utm.utm_campaign, "couple-deadline");
  assert.equal(utm.fbclid, "abc");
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
