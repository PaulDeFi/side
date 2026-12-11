import { confirmationEmail, sendMail } from "@/lib/email";
import { sendPurchaseCapi } from "@/lib/meta";
import { getOrder, recordPurchase, saveOrder } from "@/lib/orders";
import { computeTotalCents, type DurationId, type ExtraId } from "@/lib/pricing";
import { SITE_URL } from "@/lib/brand";
import { createCheckoutSession } from "@/lib/stripe";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    orderId?: string;
    duration?: DurationId;
    extras?: Partial<Record<ExtraId, boolean>>;
    immediate?: boolean;
    waive?: boolean;
  };
  if (!body.orderId) return Response.json({ error: "Commande manquante." }, { status: 400 });
  if (!body.immediate || !body.waive) {
    return Response.json(
      { error: "Les deux cases sur la rétractation sont obligatoires." },
      { status: 400 },
    );
  }
  const order = await getOrder(body.orderId);
  if (!order) return Response.json({ error: "Commande introuvable." }, { status: 404 });

  const duration = body.duration ?? order.duration;
  const extras = body.extras ?? order.extras;
  order.duration = duration;
  order.extras = extras;
  order.amountCents = computeTotalCents(duration, extras);
  order.updatedAt = new Date().toISOString();

  if (!process.env.STRIPE_SECRET_KEY) {
    order.status = "paid";
    order.paidAt = new Date().toISOString();
    await saveOrder(order);
    await recordPurchase(order);
    const mail = confirmationEmail(order);
    await sendMail({ to: order.email, ...mail });
    await sendPurchaseCapi(order);
    return Response.json({
      url: `${SITE_URL}/merci?id=${order.id}`,
      mock: true,
      detail: "STRIPE_SECRET_KEY absente : paiement simulé en local uniquement.",
    });
  }

  order.status = "pending_payment";
  const session = await createCheckoutSession(order);
  order.stripeSessionId = session.id;
  await saveOrder(order);
  return Response.json({ url: session.url });
}
