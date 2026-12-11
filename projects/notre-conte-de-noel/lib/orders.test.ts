import assert from "node:assert/strict";
import test from "node:test";
import { EMPTY_DRAFT } from "./funnel.ts";
import { createOrderInput, orderIsPaid } from "./orders.ts";

test("une commande d'aperçu n'est pas un achat", () => {
  const order = createOrderInput({
    email: "a@b.fr",
    draft: EMPTY_DRAFT,
    previewSvg: "<svg />",
  });
  assert.equal(order.status, "preview");
  assert.equal(order.eventId, order.id);
  assert.ok(order.eventId.length > 8);
  assert.equal(order.currency, "eur");
  assert.equal(orderIsPaid(order), false);
});

test("une commande n'est payée qu'après le statut paid", () => {
  const order = createOrderInput({
    email: "a@b.fr",
    draft: EMPTY_DRAFT,
    previewSvg: "<svg />",
  });
  assert.equal(orderIsPaid({ ...order, status: "pending_payment" }), false);
  assert.equal(orderIsPaid({ ...order, status: "paid", paidAt: "2026-12-11T00:00:00.000Z" }), true);
});

test("le code du bon cadeau n'est pas le jeton client", () => {
  const order = createOrderInput({
    email: "a@b.fr",
    draft: EMPTY_DRAFT,
    previewSvg: "<svg />",
  });
  assert.ok(order.voucherCode);
  assert.notEqual(order.voucherCode, order.customerToken);
  assert.doesNotMatch(order.voucherCode, /-/);
});
