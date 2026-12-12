import assert from "node:assert/strict";
import test from "node:test";
import { EMPTY_DRAFT } from "./funnel.ts";
import {
  confirmationEmail,
  DEFAULT_SMTP_HOST,
  mailTransportKind,
  sendMail,
  sendViaSmtp,
  smtpConfig,
} from "./email.ts";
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

test("sans Resend ni SMTP, sendMail ne jette pas", async () => {
  const prev = {
    resend: process.env.RESEND_API_KEY,
    smtp: process.env.SMTP_PASS,
    ovh: process.env.INSTATECH_SMTP_PASSWORD,
  };
  delete process.env.RESEND_API_KEY;
  delete process.env.SMTP_PASS;
  delete process.env.INSTATECH_SMTP_PASSWORD;
  try {
    assert.equal(mailTransportKind(), "dry-run");
    const result = await sendMail({
      to: "a@b.fr",
      subject: "test",
      html: "<p>ok</p>",
      text: "ok",
    });
    assert.equal(result.ok, true);
    assert.match(result.detail, /dry-run/);
  } finally {
    if (prev.resend !== undefined) process.env.RESEND_API_KEY = prev.resend;
    if (prev.smtp !== undefined) process.env.SMTP_PASS = prev.smtp;
    if (prev.ovh !== undefined) process.env.INSTATECH_SMTP_PASSWORD = prev.ovh;
  }
});

test("SMTP : défauts OVH, mot de passe INSTATECH_SMTP_PASSWORD, Resend prioritaire", () => {
  assert.equal(smtpConfig({}), null);
  const cfg = smtpConfig({ INSTATECH_SMTP_PASSWORD: "secret-ovh" });
  assert.ok(cfg);
  assert.equal(cfg.host, DEFAULT_SMTP_HOST);
  assert.equal(cfg.port, 587);
  assert.equal(cfg.secure, false);
  assert.equal(cfg.user, BRAND.email);
  assert.equal(cfg.pass, "secret-ovh");
  const over = smtpConfig({
    SMTP_PASS: "smtp-pass",
    INSTATECH_SMTP_PASSWORD: "ignored",
    SMTP_HOST: "smtp.example.fr",
    SMTP_PORT: "465",
    SMTP_USER: "films@instatech.fr",
  });
  assert.equal(over?.host, "smtp.example.fr");
  assert.equal(over?.port, 465);
  assert.equal(over?.secure, true);
  assert.equal(over?.user, "films@instatech.fr");
  assert.equal(over?.pass, "smtp-pass");
  assert.equal(mailTransportKind({ RESEND_API_KEY: "re_x" }), "resend");
  assert.equal(mailTransportKind({ INSTATECH_SMTP_PASSWORD: "x" }), "smtp");
  assert.equal(mailTransportKind({}), "dry-run");
});

test("SMTP : sendViaSmtp envoie from/to sans réseau réel", async () => {
  const sent: Record<string, unknown>[] = [];
  await sendViaSmtp(
    { to: "client@ex.fr", subject: "Sujet", html: "<p>ok</p>", text: "ok" },
    { host: "pro3.mail.ovh.net", port: 587, secure: false, user: BRAND.email, pass: "x" },
    () => ({
      sendMail: async (mail) => {
        sent.push(mail);
        return { messageId: "1" };
      },
    }),
  );
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, "client@ex.fr");
  assert.equal(sent[0].subject, "Sujet");
  assert.match(String(sent[0].from), /paul@contedenoel.fr/);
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
