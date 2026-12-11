import assert from "node:assert/strict";
import test from "node:test";
import { EMPTY_DRAFT } from "./funnel.ts";
import { createOrderInput } from "./orders.ts";
import { checkoutSessionParams } from "./stripe.ts";

test("Checkout laisse Stripe choisir les moyens du Dashboard", () => {
  const order = createOrderInput({
    email: "paul@instatech.fr",
    draft: EMPTY_DRAFT,
    previewSvg: "<svg/>",
  });
  const params = checkoutSessionParams(order);
  assert.equal(params.mode, "payment");
  assert.equal(params.currency, "eur");
  assert.equal(params.payment_method_types, undefined);
  assert.doesNotMatch(JSON.stringify(params), /paypal/);
});
