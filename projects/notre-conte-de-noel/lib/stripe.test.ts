import assert from "node:assert/strict";
import test from "node:test";
import { EMPTY_DRAFT } from "./funnel.ts";
import { createOrderInput } from "./orders.ts";
import { CHECKOUT_PAYMENT_METHODS, checkoutSessionParams } from "./stripe.ts";

test("Checkout propose carte, PayPal et Klarna", () => {
  assert.deepEqual(CHECKOUT_PAYMENT_METHODS, ["card", "paypal", "klarna"]);
  const order = createOrderInput({
    email: "paul@instatech.fr",
    draft: EMPTY_DRAFT,
    previewSvg: "<svg/>",
  });
  const params = checkoutSessionParams(order);
  assert.deepEqual(params.payment_method_types, ["card", "paypal", "klarna"]);
  assert.equal(params.mode, "payment");
});
