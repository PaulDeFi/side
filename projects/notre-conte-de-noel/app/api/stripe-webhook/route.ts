import { withJson } from "@/lib/http";
import { getStripe } from "@/lib/stripe";
import {
  handleCheckoutSessionEvent,
  isCheckoutSessionEvent,
  type CheckoutSessionLike,
} from "@/lib/stripe-webhook";

export const POST = withJson(async (request: Request) => {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !process.env.STRIPE_SECRET_KEY) {
    return Response.json({ error: "Webhook Stripe non configuré." }, { status: 501 });
  }
  const raw = await request.text();
  const sig = request.headers.get("stripe-signature");
  if (!sig) return Response.json({ error: "Signature manquante." }, { status: 400 });

  const stripe = getStripe();
  let event;
  try {
    event = stripe.webhooks.constructEvent(raw, sig, secret);
  } catch {
    return Response.json({ error: "Signature invalide." }, { status: 400 });
  }

  if (isCheckoutSessionEvent(event.type)) {
    await handleCheckoutSessionEvent(event.type, event.data.object as CheckoutSessionLike);
  }

  return Response.json({ received: true });
});
