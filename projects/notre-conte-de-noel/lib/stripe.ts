import Stripe from "stripe";
import { BRAND, SITE_URL } from "./brand.ts";
import { lineItems, voucherLineItem, type ProductKind } from "./pricing.ts";
import type { Order } from "./orders.ts";
import { checkoutMetadata } from "./utm.ts";

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY manquante.");
  return new Stripe(key);
}

export async function sessionIsPaid(sessionId: string): Promise<boolean> {
  if (!process.env.STRIPE_SECRET_KEY || !sessionId) return false;
  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    return session.payment_status === "paid";
  } catch (error) {
    console.error("[stripe] session", error);
    return false;
  }
}

/** PayPal et Klarna : activés ici. Le Dashboard Stripe doit aussi les autoriser. */
export const CHECKOUT_PAYMENT_METHODS: Stripe.Checkout.SessionCreateParams.PaymentMethodType[] = [
  "card",
  "paypal",
  "klarna",
];

export function checkoutSessionParams(order: Order): Stripe.Checkout.SessionCreateParams {
  const kind: ProductKind = order.productKind || "film";
  const items = kind === "voucher" ? voucherLineItem() : lineItems(order.duration, order.extras, order.draft.extraKids);
  const success =
    kind === "voucher"
      ? `${SITE_URL}/merci?session_id={CHECKOUT_SESSION_ID}`
      : `${SITE_URL}/merci?session_id={CHECKOUT_SESSION_ID}`;
  const cancel =
    kind === "voucher" ? `${SITE_URL}/bon-cadeau` : `${SITE_URL}/offre?id=${order.id}`;
  return {
    mode: "payment",
    locale: "fr",
    customer_email: order.email,
    client_reference_id: order.id,
    success_url: success,
    cancel_url: cancel,
    payment_method_types: CHECKOUT_PAYMENT_METHODS,
    metadata: {
      ...checkoutMetadata(order),
      product_kind: kind,
    },
    line_items: items.map((item) => ({
      quantity: 1,
      price_data: {
        currency: "eur",
        unit_amount: item.amountCents,
        product_data: {
          name: item.name,
          description:
            kind === "voucher"
              ? `${BRAND.name} — bon cadeau utilisable après le 21 décembre`
              : `${BRAND.name} — commande personnalisée`,
        },
      },
    })),
  };
}

export async function createCheckoutSession(order: Order): Promise<Stripe.Checkout.Session> {
  return getStripe().checkout.sessions.create(checkoutSessionParams(order));
}
