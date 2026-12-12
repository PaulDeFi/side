import assert from "node:assert/strict";
import test from "node:test";
import { BRAND, contactEmail, DEFAULT_CONTACT_EMAIL, DEFAULT_SITE_DOMAIN, DEFAULT_SITE_URL, SITE_URL } from "./brand.ts";

test("contact et domaine par défaut : paul@contedenoel.fr / contedenoel.fr", () => {
  assert.equal(DEFAULT_CONTACT_EMAIL, "paul@contedenoel.fr");
  assert.equal(DEFAULT_SITE_DOMAIN, "contedenoel.fr");
  assert.equal(DEFAULT_SITE_URL, "https://www.contedenoel.fr");
  assert.equal(BRAND.domain, "contedenoel.fr");
  assert.equal(contactEmail({}), DEFAULT_CONTACT_EMAIL);
});

test("NEXT_PUBLIC_CONTACT_EMAIL prime, sinon EMAIL_REPLY_TO côté serveur", () => {
  assert.equal(contactEmail({ NEXT_PUBLIC_CONTACT_EMAIL: "hello@contedenoel.fr" }), "hello@contedenoel.fr");
  assert.equal(contactEmail({ EMAIL_REPLY_TO: "reply@contedenoel.fr" }), "reply@contedenoel.fr");
  assert.equal(
    contactEmail({
      NEXT_PUBLIC_CONTACT_EMAIL: "public@contedenoel.fr",
      EMAIL_REPLY_TO: "reply@contedenoel.fr",
    }),
    "public@contedenoel.fr",
  );
  assert.equal(contactEmail({ NEXT_PUBLIC_CONTACT_EMAIL: "  " }), DEFAULT_CONTACT_EMAIL);
});

test("SITE_URL vient de NEXT_PUBLIC_SITE_URL, sinon https://www.contedenoel.fr", () => {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    assert.equal(SITE_URL, process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, ""));
  } else {
    assert.equal(SITE_URL, DEFAULT_SITE_URL);
  }
});
