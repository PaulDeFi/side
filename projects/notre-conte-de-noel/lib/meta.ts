import { createHash } from "node:crypto";
import { orderIsPaid, type Order } from "./orders.ts";
import { SITE_URL } from "./brand.ts";
import { purchaseEventId } from "./meta-events.ts";

export { purchaseEventId, pixelPurchase, pixelInitiateCheckout } from "./meta-events.ts";

function sha256(value: string): string {
  return createHash("sha256").update(value.trim().toLowerCase()).digest("hex");
}

export function hashEmail(email: string): string {
  return sha256(email);
}

export type CapiEventName = "Purchase" | "InitiateCheckout";

export function metaConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.NEXT_PUBLIC_META_PIXEL_ID && env.META_CAPI_TOKEN);
}

export function capiUserData(order: Order): Record<string, unknown> {
  const user_data: Record<string, unknown> = {
    em: [hashEmail(order.email)],
  };
  if (order.utm.fbp) user_data.fbp = order.utm.fbp;
  if (order.utm.fbc) user_data.fbc = order.utm.fbc;
  if (order.clientIp && order.clientIp !== "local") user_data.client_ip_address = order.clientIp;
  if (order.userAgent) user_data.client_user_agent = order.userAgent;
  return user_data;
}

export function capiPayload(order: Order, eventName: CapiEventName, eventSourceUrl: string) {
  return {
    event_name: eventName,
    event_time: Math.floor(Date.now() / 1000),
    event_id: purchaseEventId(order),
    event_source_url: eventSourceUrl,
    action_source: "website",
    user_data: capiUserData(order),
    custom_data: {
      currency: "EUR",
      value: order.amountCents / 100,
      content_name: "conte-noel",
      order_id: order.id,
    },
  };
}

export async function sendCapiEvent(
  order: Order,
  eventName: CapiEventName,
  opts?: { testEventCode?: string; fetchImpl?: typeof fetch; eventSourceUrl?: string },
): Promise<{ ok: boolean; detail: string; skipped?: boolean; event_id?: string }> {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const token = process.env.META_CAPI_TOKEN;
  if (!pixelId || !token) {
    return { ok: true, skipped: true, detail: `Meta CAPI non configuré : ${eventName} non envoyé.` };
  }
  const eventSourceUrl =
    opts?.eventSourceUrl ||
    (eventName === "Purchase" ? `${SITE_URL}/merci` : `${SITE_URL}/offre?id=${order.id}`);
  const event = capiPayload(order, eventName, eventSourceUrl);
  const payload = {
    data: [event],
    ...(opts?.testEventCode || process.env.META_CAPI_TEST_EVENT_CODE
      ? { test_event_code: opts?.testEventCode || process.env.META_CAPI_TEST_EVENT_CODE }
      : {}),
  };
  const fetchImpl = opts?.fetchImpl ?? fetch;
  const res = await fetchImpl(`https://graph.facebook.com/v21.0/${pixelId}/events?access_token=${token}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text();
    return { ok: false, detail: `CAPI ${res.status} ${text.slice(0, 200)}`, event_id: event.event_id };
  }
  return { ok: true, detail: `${eventName} CAPI envoyé`, event_id: event.event_id };
}

export async function sendPurchaseCapi(
  order: Order,
  opts?: { testEventCode?: string; fetchImpl?: typeof fetch },
): Promise<{ ok: boolean; detail: string; skipped?: boolean; event_id?: string }> {
  if (!orderIsPaid(order)) {
    return { ok: true, skipped: true, detail: "Purchase CAPI ignoré : commande non payée." };
  }
  return sendCapiEvent(order, "Purchase", opts);
}

export async function sendInitiateCheckoutCapi(
  order: Order,
  opts?: { testEventCode?: string; fetchImpl?: typeof fetch },
): Promise<{ ok: boolean; detail: string; skipped?: boolean; event_id?: string }> {
  return sendCapiEvent(order, "InitiateCheckout", opts);
}
