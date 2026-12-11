import assert from "node:assert/strict";
import test from "node:test";
import { computeTotalCents, DURATIONS, euros, lineItems } from "./pricing.ts";

test("les trois durées correspondent au plan FR TTC", () => {
  assert.equal(DURATIONS["90"].priceCents, 3990);
  assert.equal(DURATIONS["120"].priceCents, 4990);
  assert.equal(DURATIONS["180"].priceCents, 5990);
});

test("aucun prix n'est un ancrage barré : le total est la somme réelle", () => {
  const total = computeTotalCents("120", { song: true, book: true });
  assert.equal(total, 4990 + 1990 + 1290);
  assert.match(euros(total), /82,70/);
});

test("les line items Stripe reprennent les libellés français", () => {
  const items = lineItems("90", { letter: true });
  assert.equal(items[0].name, "Conte animé 1 min 30");
  assert.equal(items[1]?.name, "Lettre lue par la narratrice");
});
