import assert from "node:assert/strict";
import test from "node:test";
import { EMPTY_DRAFT } from "./funnel.ts";
import { confirmationEmail } from "./email.ts";
import { createOrderInput, giftCardPath } from "./orders.ts";

test("le mail de confirmation d'un film inclut le jeton client", () => {
  const order = createOrderInput({
    email: "a@b.fr",
    draft: { ...EMPTY_DRAFT, buyerFirstName: "Paul" },
    previewSvg: "<svg />",
  });
  const mail = confirmationEmail(order);
  assert.match(mail.html, /token=/);
  assert.match(mail.text, /token=/);
  assert.ok(mail.html.includes(order.customerToken));
  assert.ok(mail.text.includes(order.customerToken));
  assert.ok(mail.html.includes(`/commande/${order.id}/scenario`));
});

test("sans prénom : Bonjour, et pas Bonjour ,", () => {
  const order = createOrderInput({
    email: "a@b.fr",
    draft: EMPTY_DRAFT,
    previewSvg: "<svg />",
  });
  const mail = confirmationEmail(order);
  assert.match(mail.text, /^Bonjour,/);
  assert.doesNotMatch(mail.text, /Bonjour ,/);
  assert.doesNotMatch(mail.html, /Bonjour ,/);
});

test("le mail de confirmation d'un bon inclut le jeton de /carte-cadeau", () => {
  const order = createOrderInput({
    email: "a@b.fr",
    draft: EMPTY_DRAFT,
    previewSvg: "<svg />",
    productKind: "voucher",
  });
  const mail = confirmationEmail(order);
  const path = giftCardPath(order);
  assert.ok(mail.html.includes(path));
  assert.ok(mail.text.includes(path));
  assert.ok(mail.html.includes(`token=${order.customerToken}`));
  assert.doesNotMatch(mail.html, /\/offrir\/surprise/);
  assert.match(mail.text, /\/creer\?bon=/);
  assert.match(mail.text, /21 décembre/);
  assert.doesNotMatch(mail.text, /après le 21/);
});
