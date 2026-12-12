import Stripe from "stripe";
import { BRAND, SITE_URL } from "./brand.ts";
import { COMPANY } from "./legal.ts";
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

/**
 * Checkout n'accepte pas `automatic_payment_methods` (c'est un champ PaymentIntent).
 * Sans `payment_method_types`, Stripe affiche les moyens du Dashboard (carte, Klarna,
 * PayPal dès qu'il est activé). Les forcer ici ferait échouer la session si l'un
 * d'eux n'est pas actif sur le compte.
 */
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
    currency: "eur",
    customer_email: order.email,
    client_reference_id: order.id,
    success_url: success,
    cancel_url: cancel,
    custom_text: {
      submit: { message: `Prix TTC, ${COMPANY.vatIncluded}. N° TVA ${COMPANY.vatNumber}.` },
    },
    metadata: {
      ...checkoutMetadata(order),
      product_kind: kind,
    },
    line_items: items.map((item) => ({
      quantity: 1,
      price_data: {
        currency: "eur",
        unit_amount: item.amountCents,
        tax_behavior: "inclusive",
        product_data: {
          name: item.name,
          description:
            kind === "voucher"
              ? `${BRAND.name} — bon cadeau : le destinataire crée le film avant le 21 décembre, 23 h 59. ${COMPANY.vatIncluded}.`
              : `${BRAND.name} — commande personnalisée. ${COMPANY.vatIncluded}.`,
        },
      },
    })),
  };
}

export async function createCheckoutSession(order: Order): Promise<Stripe.Checkout.Session> {
  return getStripe().checkout.sessions.create(checkoutSessionParams(order));
}
