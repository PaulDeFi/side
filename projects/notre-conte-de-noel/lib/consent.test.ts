import assert from "node:assert/strict";
import test from "node:test";
import { marketingAllowed, parseCookieChoice, CONSENT_COPY } from "./consent.ts";

test("le pixel n'est pas autorisé tant que le choix n'est pas « tout »", () => {
  assert.equal(marketingAllowed(null), false);
  assert.equal(marketingAllowed("essential"), false);
  assert.equal(marketingAllowed("all"), true);
  assert.equal(parseCookieChoice("nope"), null);
});

test("les libellés de consentement photo parlent d'effacement", () => {
  assert.match(CONSENT_COPY.photo, /30 jours/);
  assert.match(CONSENT_COPY.child, /autorité parentale/);
});
