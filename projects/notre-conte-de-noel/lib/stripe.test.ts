import assert from "node:assert/strict";
import test from "node:test";
import { SITE_URL } from "./brand.ts";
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
  assert.equal(params.line_items?.[0]?.price_data?.tax_behavior, "inclusive");
  assert.equal(params.line_items?.[0]?.price_data?.unit_amount, order.amountCents);
  assert.match(JSON.stringify(params.custom_text), /TVA 20 % incluse/);
  assert.doesNotMatch(JSON.stringify(params), /"automatic_tax"/);
  assert.ok(params.success_url?.startsWith(`${SITE_URL}/merci`));
  assert.ok(params.cancel_url?.startsWith(`${SITE_URL}/`));
});
