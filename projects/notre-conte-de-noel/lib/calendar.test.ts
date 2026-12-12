import assert from "node:assert/strict";
import test from "node:test";
import {
  CLOSED_ERROR,
  canAcceptOrder,
  expressIsChargeable,
  expressOfferCopy,
  expressShouldPreselect,
  isExpressOpen,
  isFunnelClosed,
  isStandardOpen,
} from "./calendar.ts";

test("clôture standard le 21/12 à 23 h 59, Express seulement 22 et 23", () => {
  assert.equal(isStandardOpen(new Date("2026-12-21T22:59:00+01:00")), true);
  assert.equal(isStandardOpen(new Date("2026-12-22T00:00:30+01:00")), false);
  assert.equal(isExpressOpen(new Date("2026-12-21T23:00:00+01:00")), false);
  assert.equal(isExpressOpen(new Date("2026-12-22T10:00:00+01:00")), true);
  assert.equal(isExpressOpen(new Date("2026-12-23T18:00:00+01:00")), true);
  assert.equal(isExpressOpen(new Date("2026-12-24T08:00:00+01:00")), false);
  assert.equal(canAcceptOrder(new Date("2026-12-22T10:00:00+01:00"), false).ok, false);
  assert.equal(canAcceptOrder(new Date("2026-12-22T10:00:00+01:00"), true).ok, false);
  assert.equal(canAcceptOrder(new Date("2026-12-22T10:00:00+01:00"), true).error, CLOSED_ERROR);
  assert.equal(canAcceptOrder(new Date("2026-12-21T12:00:00+01:00"), true).ok, true);
  assert.equal(isFunnelClosed(new Date("2026-12-21T23:59:59+01:00")), false);
  assert.equal(isFunnelClosed(new Date("2026-12-22T00:00:00+01:00")), true);
});

test("Express : pas de pré-cochage avant le 22, pré-coché quand le standard est clos", () => {
  assert.equal(expressIsChargeable(new Date("2026-12-11T12:00:00+01:00")), false);
  assert.equal(expressShouldPreselect(new Date("2026-12-11T12:00:00+01:00")), false);
  assert.match(expressOfferCopy(new Date("2026-12-11T12:00:00+01:00")).hint, /n'entre pas dans le total/);
  assert.equal(expressShouldPreselect(new Date("2026-12-22T10:00:00+01:00")), true);
  assert.match(expressOfferCopy(new Date("2026-12-22T10:00:00+01:00")).banner ?? "", /pré-coché/);
});
