import assert from "node:assert/strict";
import test from "node:test";
import { checkoutMode } from "./checkout-policy.ts";

test("sans clé Stripe, le paiement n'est simulé qu'hors production", () => {
  assert.equal(checkoutMode({ NODE_ENV: "development" }), "mock");
  assert.equal(checkoutMode({ NODE_ENV: "test" }), "mock");
  assert.equal(checkoutMode({ NODE_ENV: "production" }), "unavailable");
});

test("une clé Stripe force le vrai checkout", () => {
  assert.equal(checkoutMode({ NODE_ENV: "production", STRIPE_SECRET_KEY: "sk_test_x" }), "stripe");
  assert.equal(checkoutMode({ NODE_ENV: "development", STRIPE_SECRET_KEY: "sk_test_x" }), "stripe");
});
