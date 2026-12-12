import { confirmationEmail, sendMail } from "@/lib/email";
import { sendInitiateCheckoutCapi, sendPurchaseCapi } from "@/lib/meta";
import {
  createOrderInput,
  getOrder,
  getOrderByVoucherCode,
  invalidOrderIdResponse,
  recordPurchase,
  saveOrder,
} from "@/lib/orders";
import { showUpsells } from "@/lib/flags";
import { computeTotalCents, EMPTY_EXTRAS, type DurationId, type ExtraId } from "@/lib/pricing";
import { SITE_URL } from "@/lib/brand";
import { canAcceptOrder } from "@/lib/calendar";
import { checkoutMode } from "@/lib/checkout-policy";
import { createCheckoutSession } from "@/lib/stripe";
import { readRequestJson, withJson } from "@/lib/http";
import { mergeUtm, normalizeUtm, type Utm } from "@/lib/utm";
import { applyGiftRedemption, assertVoucherRedeemable } from "@/lib/vouchers";

export const POST = withJson(async (request: Request) => {
  const parsed = await readRequestJson<{
    orderId?: string;
    duration?: DurationId;
    extras?: Partial<Record<ExtraId, boolean>>;
    extraKids?: number;
    productKind?: "film" | "voucher" | "pack";
    email?: string;
    immediate?: boolean;
    waive?: boolean;
    utm?: Utm;
  }>(request);
  if (!parsed.ok) return parsed.response;
  const body = parsed.value;
  if (!body.immediate || !body.waive) {
    return Response.json(
      { error: "Les deux cases sur la rétractation sont obligatoires." },
      { status: 400 },
    );
  }

  if (body.productKind === "voucher") {
    const voucherWindow = canAcceptOrder(new Date(), false);
    if (!voucherWindow.ok) return Response.json({ error: voucherWindow.error }, { status: 400 });
    if (!body.email) return Response.json({ error: "Indiquez un e-mail pour le bon cadeau." }, { status: 400 });
    const { EMPTY_DRAFT, isValidEmail } = await import("@/lib/funnel");
    if (!isValidEmail(body.email)) return Response.json({ error: "E-mail invalide." }, { status: 400 });
    const voucher = createOrderInput({
      email: body.email,
      draft: { ...EMPTY_DRAFT, email: body.email, emailConfirm: body.email, previewOptIn: true },
      duration: "180",
      productKind: "voucher",
      previewSvg: "<svg xmlns='http://www.w3.org/2000/svg'/>",
    });
    voucher.status = "pending_payment";
    const modeV = checkoutMode();
    if (modeV === "unavailable") {
      return Response.json(
        { error: "Paiement indisponible pour le moment. Réessayez un peu plus tard." },
        { status: 503 },
      );
    }
    if (modeV === "mock") {
      voucher.status = "paid";
      voucher.paidAt = new Date().toISOString();
      await saveOrder(voucher);
      await recordPurchase(voucher);
      const mail = confirmationEmail(voucher);
      await sendMail({ to: voucher.email, ...mail });
      return Response.json({ url: `${SITE_URL}/merci?id=${voucher.id}` });
    }
    await saveOrder(voucher);
    const session = await createCheckoutSession(voucher);
    voucher.stripeSessionId = session.id;
    await saveOrder(voucher);
    return Response.json({ url: session.url });
  }

  if (!body.orderId) return Response.json({ error: "Commande manquante." }, { status: 400 });
  const badId = invalidOrderIdResponse(body.orderId);
  if (badId) return badId;
  const order = await getOrder(body.orderId);
  if (!order) return Response.json({ error: "Commande introuvable." }, { status: 404 });

  const duration = body.duration ?? order.duration;
  if (!showUpsells() && duration === "pack") {
    return Response.json({ error: "Cette formule n'est pas disponible." }, { status: 400 });
  }
  const extras = showUpsells()
    ? { ...(body.extras ?? order.extras) }
    : { ...EMPTY_EXTRAS };
  if (showUpsells() && body.extraKids != null) order.draft.extraKids = body.extraKids;
  if (!showUpsells()) order.draft.extraKids = 0;
  order.duration = duration;
  order.productKind = duration === "pack" ? "pack" : "film";
  order.extras = extras;
  order.updatedAt = new Date().toISOString();
  order.clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || order.clientIp;
  order.userAgent = request.headers.get("user-agent") || order.userAgent;
  if (body.utm) order.utm = mergeUtm(order.utm, normalizeUtm(body.utm));

  const giftCode = (order.draft.voucherCode || "").trim();
  if (giftCode) {
    const voucher = await getOrderByVoucherCode(giftCode);
    const check = assertVoucherRedeemable(voucher);
    if (!check.ok) return Response.json({ error: check.error }, { status: 400 });
    applyGiftRedemption(order, check.voucher);
    await saveOrder(check.voucher);
    await saveOrder(order);
    await recordPurchase(order);
    const mail = confirmationEmail(order);
    await sendMail({ to: order.email, ...mail });
    await sendInitiateCheckoutCapi(order);
    await sendPurchaseCapi(order);
    return Response.json({ url: `${SITE_URL}/merci?id=${order.id}` });
  }

  const windowCheck = canAcceptOrder(new Date(), Boolean(extras.express));
  if (!windowCheck.ok) return Response.json({ error: windowCheck.error }, { status: 400 });
  order.amountCents = computeTotalCents(duration, extras, order.draft.extraKids || 0);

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
