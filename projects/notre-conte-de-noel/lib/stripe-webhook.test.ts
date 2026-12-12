import assert from "node:assert/strict";
import test from "node:test";
import { EMPTY_DRAFT } from "./funnel.ts";
import { createOrderInput, orderIsPaid, type Order } from "./orders.ts";
import {
  checkoutSessionPaid,
  handleCheckoutSessionEvent,
  paymentIntentId,
  shouldMarkCheckoutFailed,
  shouldMarkCheckoutPaid,
  type CheckoutWebhookDeps,
} from "./stripe-webhook.ts";

function pendingOrder(): Order {
  const order = createOrderInput({
    email: "paul@instatech.fr",
    draft: EMPTY_DRAFT,
    previewSvg: "<svg/>",
  });
  order.status = "pending_payment";
  order.stripeSessionId = "cs_test_1";
  return order;
}

function depsFor(order: Order): CheckoutWebhookDeps & { capiCalls: number; purchases: number; mails: number } {
  const deps: CheckoutWebhookDeps & { capiCalls: number; purchases: number; mails: number } = {
    capiCalls: 0,
    purchases: 0,
    mails: 0,
    getOrderBySession: async (id) => (order.stripeSessionId === id ? order : null),
    getOrder: async (id) => (order.id === id ? order : null),
    saveOrder: async (next) => {
      Object.assign(order, next);
      return order;
    },
    recordPurchase: async () => {
      deps.purchases += 1;
    },
    sendMail: async () => {
      deps.mails += 1;
      return { ok: true, detail: "dry-run" };
    },
    confirmationEmail: () => ({ subject: "ok", html: "", text: "" }),
    sendPurchaseCapi: async (paid) => {
      if (!orderIsPaid(paid)) {
        return { ok: true, skipped: true, detail: "Purchase CAPI ignoré : commande non payée." };
      }
      deps.capiCalls += 1;
      return { ok: true, detail: "sent" };
    },
    runPaidToScenario: async () => ({ orderId: order.id, events: [], totalCostUsd: 0 }),
  };
  return deps;
}

test("completed n'est payé que si payment_status === paid", () => {
  assert.equal(checkoutSessionPaid({ payment_status: "paid" }), true);
  assert.equal(checkoutSessionPaid({ payment_status: "unpaid" }), false);
  assert.equal(checkoutSessionPaid({ payment_status: "no_payment_required" }), false);
  assert.equal(shouldMarkCheckoutPaid("checkout.session.completed", { payment_status: "unpaid" }), false);
  assert.equal(shouldMarkCheckoutPaid("checkout.session.completed", { payment_status: "paid" }), true);
  assert.equal(shouldMarkCheckoutPaid("checkout.session.async_payment_succeeded", { payment_status: "unpaid" }), true);
  assert.equal(shouldMarkCheckoutFailed("checkout.session.async_payment_failed"), true);
  assert.equal(shouldMarkCheckoutFailed("checkout.session.completed"), false);
});

test("payment_intent string ou objet", () => {
  assert.equal(paymentIntentId({ id: "cs", payment_intent: "pi_1" }), "pi_1");
  assert.equal(paymentIntentId({ id: "cs", payment_intent: { id: "pi_2" } }), "pi_2");
  assert.equal(paymentIntentId({ id: "cs", payment_intent: null }), undefined);
});

test("checkout.session.completed unpaid : pas payé, pas de CAPI", async () => {
  const order = pendingOrder();
  const deps = depsFor(order);
  const result = await handleCheckoutSessionEvent(
    "checkout.session.completed",
    { id: "cs_test_1", payment_status: "unpaid", metadata: { orderId: order.id } },
    deps,
  );
  assert.equal(result.action, "ignored");
  assert.equal(result.capiSent, false);
  assert.equal(order.status, "pending_payment");
  assert.equal(deps.capiCalls, 0);
  assert.equal(deps.purchases, 0);
  assert.equal(deps.mails, 0);
  assert.equal(orderIsPaid(order), false);
});

test("checkout.session.completed paid : commande payée et CAPI", async () => {
  const order = pendingOrder();
  const deps = depsFor(order);
  const result = await handleCheckoutSessionEvent(
    "checkout.session.completed",
    {
      id: "cs_test_1",
      payment_status: "paid",
      payment_intent: "pi_paid",
      metadata: { orderId: order.id },
    },
    deps,
  );
  assert.equal(result.action, "paid");
  assert.equal(result.capiSent, true);
  assert.equal(deps.capiCalls, 1);
  assert.equal(deps.purchases, 1);
  assert.equal(deps.mails, 1);
  assert.equal(order.stripePaymentIntent, "pi_paid");
  assert.ok(orderIsPaid(order));
});

test("async_payment_succeeded : payé même si completed était unpaid", async () => {
  const order = pendingOrder();
  const deps = depsFor(order);
  await handleCheckoutSessionEvent(
    "checkout.session.completed",
    { id: "cs_test_1", payment_status: "unpaid" },
    deps,
  );
  const result = await handleCheckoutSessionEvent(
    "checkout.session.async_payment_succeeded",
    { id: "cs_test_1", payment_status: "paid", payment_intent: { id: "pi_klarna" } },
    deps,
  );
  assert.equal(result.action, "paid");
  assert.equal(result.capiSent, true);
  assert.equal(deps.capiCalls, 1);
  assert.equal(order.stripePaymentIntent, "pi_klarna");
  assert.ok(orderIsPaid(order));
});

test("async_payment_failed : échec, pas de CAPI", async () => {
  const order = pendingOrder();
  const deps = depsFor(order);
  const result = await handleCheckoutSessionEvent(
    "checkout.session.async_payment_failed",
    { id: "cs_test_1", payment_status: "unpaid" },
    deps,
  );
  assert.equal(result.action, "failed");
  assert.equal(result.capiSent, false);
  assert.equal(order.status, "cancelled");
  assert.equal(deps.capiCalls, 0);
  assert.equal(orderIsPaid(order), false);
});

test("un e-mail de confirmation qui jette n'empêche pas le webhook", async () => {
  const order = pendingOrder();
  const deps = depsFor(order);
  deps.sendMail = async () => {
    throw new Error("Resend down");
  };
  const result = await handleCheckoutSessionEvent(
    "checkout.session.completed",
    { id: "cs_test_1", payment_status: "paid", payment_intent: "pi_mail" },
    deps,
  );
  assert.equal(result.action, "paid");
  assert.ok(orderIsPaid(order));
  assert.equal(deps.purchases, 1);
});

test("un second événement payé n'envoie pas un second Purchase CAPI", async () => {
  const order = pendingOrder();
  const deps = depsFor(order);
  await handleCheckoutSessionEvent(
    "checkout.session.completed",
    { id: "cs_test_1", payment_status: "paid" },
    deps,
  );
  const again = await handleCheckoutSessionEvent(
    "checkout.session.async_payment_succeeded",
    { id: "cs_test_1", payment_status: "paid" },
    deps,
  );
  assert.equal(again.action, "ignored");
  assert.equal(deps.capiCalls, 1);
});
