import { confirmationEmail, sendMail } from "./email.ts";
import { sendPurchaseCapi } from "./meta.ts";
import { getOrder, getOrderBySession, orderIsPaid, recordPurchase, saveOrder, type Order } from "./orders.ts";
import { runPaidToScenario } from "./pipeline/index.ts";

export const CHECKOUT_SESSION_EVENTS = [
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "checkout.session.async_payment_failed",
] as const;

export type CheckoutSessionEventType = (typeof CHECKOUT_SESSION_EVENTS)[number];

export type CheckoutSessionLike = {
  id: string;
  payment_status?: string | null;
  payment_intent?: string | { id?: string } | null;
  metadata?: Record<string, string> | null;
};

export type CheckoutWebhookAction = "paid" | "failed" | "ignored";

export type CheckoutWebhookResult = {
  action: CheckoutWebhookAction;
  orderId?: string;
  capiSent: boolean;
};

export type CheckoutWebhookDeps = {
  getOrderBySession: (sessionId: string) => Promise<Order | null>;
  getOrder: (id: string) => Promise<Order | null>;
  saveOrder: (order: Order) => Promise<Order>;
  recordPurchase: (order: Order) => Promise<void>;
  sendMail: typeof sendMail;
  confirmationEmail: typeof confirmationEmail;
  sendPurchaseCapi: typeof sendPurchaseCapi;
  runPaidToScenario: typeof runPaidToScenario;
};

const defaultDeps: CheckoutWebhookDeps = {
  getOrderBySession,
  getOrder,
  saveOrder,
  recordPurchase,
  sendMail,
  confirmationEmail,
  sendPurchaseCapi,
  runPaidToScenario,
};

export function isCheckoutSessionEvent(type: string): type is CheckoutSessionEventType {
  return (CHECKOUT_SESSION_EVENTS as readonly string[]).includes(type);
}

export function checkoutSessionPaid(session: { payment_status?: string | null }): boolean {
  return session.payment_status === "paid";
}

export function shouldMarkCheckoutPaid(type: string, session: { payment_status?: string | null }): boolean {
  if (type === "checkout.session.async_payment_succeeded") return true;
  if (type === "checkout.session.completed") return checkoutSessionPaid(session);
  return false;
}

export function shouldMarkCheckoutFailed(type: string): boolean {
  return type === "checkout.session.async_payment_failed";
}

export function paymentIntentId(session: CheckoutSessionLike): string | undefined {
  const pi = session.payment_intent;
  if (typeof pi === "string" && pi) return pi;
  if (pi && typeof pi === "object" && typeof pi.id === "string" && pi.id) return pi.id;
  return undefined;
}

async function findOrder(session: CheckoutSessionLike, deps: CheckoutWebhookDeps): Promise<Order | null> {
  const bySession = await deps.getOrderBySession(session.id);
  if (bySession) return bySession;
  const orderId = session.metadata?.orderId;
  if (typeof orderId === "string" && orderId) return deps.getOrder(orderId);
  return null;
}

async function fulfillPaidOrder(
  order: Order,
  session: CheckoutSessionLike,
  deps: CheckoutWebhookDeps,
): Promise<CheckoutWebhookResult> {
  order.status = "paid";
  order.paidAt = new Date().toISOString();
  order.stripeSessionId = order.stripeSessionId || session.id;
  const intent = paymentIntentId(session);
  if (intent) order.stripePaymentIntent = intent;
  await deps.saveOrder(order);
  await deps.recordPurchase(order);
  try {
    const mail = deps.confirmationEmail(order);
    await deps.sendMail({ to: order.email, ...mail });
  } catch (error) {
    console.error("[stripe] confirmation e-mail", error);
  }
  const capi = await deps.sendPurchaseCapi(order);
  try {
    const pipeline = await deps.runPaidToScenario(order);
    order.scenario = pipeline.scenario;
    order.status = "scenario_ready";
    await deps.saveOrder(order);
  } catch (error) {
    console.error("pipeline after pay", error);
  }
  return { action: "paid", orderId: order.id, capiSent: Boolean(capi && !capi.skipped && capi.ok) };
}

export async function handleCheckoutSessionEvent(
  type: string,
  session: CheckoutSessionLike,
  deps: CheckoutWebhookDeps = defaultDeps,
): Promise<CheckoutWebhookResult> {
  if (!isCheckoutSessionEvent(type)) {
    return { action: "ignored", capiSent: false };
  }

  const order = await findOrder(session, deps);
  if (!order) return { action: "ignored", capiSent: false };

  if (shouldMarkCheckoutFailed(type)) {
    if (orderIsPaid(order)) {
      return { action: "ignored", orderId: order.id, capiSent: false };
    }
    order.status = "cancelled";
    order.stripeSessionId = order.stripeSessionId || session.id;
    const intent = paymentIntentId(session);
    if (intent) order.stripePaymentIntent = intent;
    await deps.saveOrder(order);
    return { action: "failed", orderId: order.id, capiSent: false };
  }

  if (!shouldMarkCheckoutPaid(type, session)) {
    console.info("[stripe] checkout.session.completed sans paiement", session.id, session.payment_status);
    return { action: "ignored", orderId: order.id, capiSent: false };
  }

  if (orderIsPaid(order)) {
    return { action: "ignored", orderId: order.id, capiSent: false };
  }

  return fulfillPaidOrder(order, session, deps);
}
