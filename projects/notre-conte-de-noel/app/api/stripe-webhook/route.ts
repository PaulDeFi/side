import { confirmationEmail, sendMail } from "@/lib/email";
import { withJson } from "@/lib/http";
import { sendPurchaseCapi } from "@/lib/meta";
import { getOrder, getOrderBySession, recordPurchase, saveOrder } from "@/lib/orders";
import { getStripe } from "@/lib/stripe";
import { runPaidToScenario } from "@/lib/pipeline";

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

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const order =
      (await getOrderBySession(session.id)) ||
      (typeof session.metadata?.orderId === "string" ? await getOrder(session.metadata.orderId) : null);
    if (order && order.status !== "paid") {
      order.status = "paid";
      order.paidAt = new Date().toISOString();
      order.stripePaymentIntent =
        typeof session.payment_intent === "string" ? session.payment_intent : undefined;
      await saveOrder(order);
      await recordPurchase(order);
      const mail = confirmationEmail(order);
      await sendMail({ to: order.email, ...mail });
      await sendPurchaseCapi(order);
      try {
        const pipeline = await runPaidToScenario(order);
        order.scenario = pipeline.scenario;
        order.status = "scenario_ready";
        await saveOrder(order);
      } catch (error) {
        console.error("pipeline after pay", error);
      }
    }
  }

  return Response.json({ received: true });
});
