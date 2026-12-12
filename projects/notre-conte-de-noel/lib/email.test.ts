import assert from "node:assert/strict";
import test from "node:test";
import { EMPTY_DRAFT } from "./funnel.ts";
import { confirmationEmail, sendMail } from "./email.ts";
import { createOrderInput, giftCardPath } from "./orders.ts";
import { BRAND, FILM_PROMISE } from "./brand.ts";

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

test("le mail de confirmation d'un film dit 24 h, retouche gratuite, et comment la demander", () => {
  const order = createOrderInput({
    email: "a@b.fr",
    draft: { ...EMPTY_DRAFT, buyerFirstName: "Paul" },
    previewSvg: "<svg />",
  });
  const mail = confirmationEmail(order);
  assert.match(mail.text, /bien reçu votre commande/);
  assert.match(mail.html, /bien reçu votre commande/);
  assert.ok(mail.text.includes(FILM_PROMISE.delivery));
  assert.ok(mail.html.includes(FILM_PROMISE.delivery));
  assert.match(mail.text, /sous 24 h/);
  assert.match(mail.text, /retouche/);
  assert.match(mail.text, /gratuite/);
  assert.match(mail.html, /gratuite/);
  assert.ok(mail.text.includes(BRAND.email));
  assert.ok(mail.html.includes(`mailto:${BRAND.email}`));
  assert.match(mail.text, /répondez à cet e-mail/);
  assert.match(mail.text, /\/aide/);
  assert.match(mail.html, /\/aide/);
  assert.match(mail.text, /numéro de commande/);
});

test("sans RESEND_API_KEY, sendMail ne jette pas", async () => {
  const prev = process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_KEY;
  try {
    const result = await sendMail({
      to: "a@b.fr",
      subject: "test",
      html: "<p>ok</p>",
      text: "ok",
    });
    assert.equal(result.ok, true);
    assert.match(result.detail, /RESEND_API_KEY absente/);
  } finally {
    if (prev !== undefined) process.env.RESEND_API_KEY = prev;
  }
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
