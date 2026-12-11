import { confirmationEmail, sendMail } from "@/lib/email";
import { sendInitiateCheckoutCapi, sendPurchaseCapi } from "@/lib/meta";
import { getOrder, recordPurchase, saveOrder } from "@/lib/orders";
import { computeTotalCents, type DurationId, type ExtraId } from "@/lib/pricing";
import { SITE_URL } from "@/lib/brand";
import { canAcceptOrder } from "@/lib/calendar";
import { checkoutMode } from "@/lib/checkout-policy";
import { createCheckoutSession } from "@/lib/stripe";
import { readRequestJson, withJson } from "@/lib/http";
import { mergeUtm, normalizeUtm, type Utm } from "@/lib/utm";

export const POST = withJson(async (request: Request) => {
  const parsed = await readRequestJson<{
    orderId?: string;
    duration?: DurationId;
    extras?: Partial<Record<ExtraId, boolean>>;
    immediate?: boolean;
    waive?: boolean;
    utm?: Utm;
  }>(request);
  if (!parsed.ok) return parsed.response;
  const body = parsed.value;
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
  const windowCheck = canAcceptOrder(new Date(), Boolean(extras.express));
  if (!windowCheck.ok) return Response.json({ error: windowCheck.error }, { status: 400 });
  order.amountCents = computeTotalCents(duration, extras);
  order.updatedAt = new Date().toISOString();
  order.clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || order.clientIp;
  order.userAgent = request.headers.get("user-agent") || order.userAgent;
  if (body.utm) order.utm = mergeUtm(order.utm, normalizeUtm(body.utm));

  const mode = checkoutMode();
  if (mode === "unavailable") {
    return Response.json(
      { error: "Paiement indisponible pour le moment. Réessayez un peu plus tard." },
      { status: 503 },
    );
  }
  if (mode === "mock") {
    order.status = "paid";
    order.paidAt = new Date().toISOString();
    await saveOrder(order);
    await recordPurchase(order);
    const mail = confirmationEmail(order);
    await sendMail({ to: order.email, ...mail });
    await sendInitiateCheckoutCapi(order);
    await sendPurchaseCapi(order);
    return Response.json({ url: `${SITE_URL}/merci?id=${order.id}` });
  }

  order.status = "pending_payment";
  await sendInitiateCheckoutCapi(order);
  const session = await createCheckoutSession(order);
  order.stripeSessionId = session.id;
  await saveOrder(order);
  return Response.json({ url: session.url });
});
