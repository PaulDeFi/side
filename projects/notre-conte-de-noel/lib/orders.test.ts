import assert from "node:assert/strict";
import test from "node:test";
import { EMPTY_DRAFT } from "./funnel.ts";
import { createOrderInput, getOrder, giftCardPath, isOrderId, orderIsPaid, previewFingerprint, tokenEquals } from "./orders.ts";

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

test("un id qui n'est pas un UUID est rejeté avant toute lecture", async () => {
  const order = createOrderInput({
    email: "a@b.fr",
    draft: EMPTY_DRAFT,
    previewSvg: "<svg />",
  });
  assert.equal(isOrderId("pas-un-vrai-id"), false);
  assert.equal(isOrderId("commande-absente"), false);
  assert.equal(isOrderId(order.id), true);
  assert.equal(await getOrder("pas-un-vrai-id"), null);
  assert.equal(await getOrder("not-a-uuid"), null);
});

test("tokenEquals compare en temps constant et refuse l'absence", () => {
  const order = createOrderInput({
    email: "a@b.fr",
    draft: EMPTY_DRAFT,
    previewSvg: "<svg />",
  });
  assert.equal(tokenEquals(order.customerToken, order.customerToken), true);
  assert.equal(tokenEquals(undefined, order.customerToken), false);
  assert.equal(tokenEquals("", order.customerToken), false);
  assert.equal(tokenEquals("pas-le-bon", order.customerToken), false);
  assert.equal(tokenEquals(order.id, order.customerToken), false);
  assert.ok(giftCardPath(order).includes(`id=${order.id}`));
  assert.ok(giftCardPath(order).includes(`token=${order.customerToken}`));
});

test("deux clics Voir l'affiche partagent la même empreinte", () => {
  const draft = { ...EMPTY_DRAFT, recipientFirstName: "Léa", buyerFirstName: "Paul", occasion: "Noël" };
  assert.equal(previewFingerprint("paul@instatech.fr", draft), previewFingerprint("Paul@instatech.fr", draft));
  assert.notEqual(
    previewFingerprint("paul@instatech.fr", draft),
    previewFingerprint("paul@instatech.fr", { ...draft, recipientFirstName: "Marc" }),
  );
  assert.notEqual(
    previewFingerprint("paul@instatech.fr", draft),
    previewFingerprint("paul@instatech.fr", { ...draft, extras: { ...draft.extras, song: true, book: true } }),
  );
});
