import assert from "node:assert/strict";
import test from "node:test";
import { computeTotalCents, DURATIONS, EXTRAS, FILM_DURATIONS, visibleDurations, VOUCHER, euros, extrasFromQuestionnaire, lineItems } from "./pricing.ts";

test("les trois durées correspondent au plan FR TTC", () => {
  assert.equal(DURATIONS["90"].priceCents, 3990);
  assert.equal(DURATIONS["120"].priceCents, 4990);
  assert.equal(DURATIONS["180"].priceCents, 5990);
  assert.equal(DURATIONS.pack.priceCents, 7990);
  assert.deepEqual(FILM_DURATIONS, ["90", "120", "180"]);
  assert.deepEqual(visibleDurations(), ["90", "120", "180"]);
  assert.ok(!visibleDurations().includes("pack"));
});

test("aucun prix n'est un ancrage barré : le total est la somme réelle", () => {
  const total = computeTotalCents("120", { song: true, book: true });
  assert.equal(total, 4990 + 1990 + 1290);
  assert.match(euros(total), /82,70/);
});

test("enfant supplémentaire : 4,90 € par enfant", () => {
  assert.equal(EXTRAS.extraPerson.priceCents, 490);
  assert.equal(computeTotalCents("180", { extraPerson: true }, 2), 5990 + 490 * 2);
});

test("les line items Stripe reprennent les libellés français", () => {
  const items = lineItems("90", { letter: true });
  assert.equal(items[0].name, "Conte animé 1 min 30");
  assert.equal(items[1]?.name, "Lettre lue par la narratrice");
});

test("bon cadeau dédié", () => {
  assert.equal(VOUCHER.priceCents, 5990);
});

test("chanson et livre ne se pré-cochent que sur un oui explicite", () => {
  assert.deepEqual(extrasFromQuestionnaire(undefined).song, false);
  assert.equal(extrasFromQuestionnaire({ song: true, book: false }).song, true);
  assert.equal(extrasFromQuestionnaire({ song: true, book: false }).book, false);
  assert.equal(extrasFromQuestionnaire({ song: true, book: true }).book, true);
  assert.equal(extrasFromQuestionnaire({ song: true }, { expressPreselect: true }).express, true);
});
