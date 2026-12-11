import Stripe from "stripe";
import { BRAND, SITE_URL } from "./brand.ts";
import { lineItems } from "./pricing.ts";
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

export async function createCheckoutSession(order: Order): Promise<Stripe.Checkout.Session> {
  const stripe = getStripe();
  const items = lineItems(order.duration, order.extras);
  return stripe.checkout.sessions.create({
    mode: "payment",
    locale: "fr",
    customer_email: order.email,
    client_reference_id: order.id,
    success_url: `${SITE_URL}/merci?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${SITE_URL}/offre?id=${order.id}`,
    metadata: checkoutMetadata(order),
    line_items: items.map((item) => ({
      quantity: 1,
      price_data: {
        currency: "eur",
        unit_amount: item.amountCents,
        product_data: {
          name: item.name,
          description: `${BRAND.name} — commande personnalisée`,
        },
      },
    })),
  });
}
