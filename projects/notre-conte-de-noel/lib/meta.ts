import { createHash } from "node:crypto";
import type { Order } from "./orders.ts";
import { SITE_URL } from "./brand.ts";

function sha256(value: string): string {
  return createHash("sha256").update(value.trim().toLowerCase()).digest("hex");
}

export function hashEmail(email: string): string {
  return sha256(email);
}

export async function sendPurchaseCapi(order: Order, opts?: { testEventCode?: string }): Promise<{
  ok: boolean;
  detail: string;
}> {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const token = process.env.META_CAPI_TOKEN;
  if (!pixelId || !token) {
    return { ok: true, detail: "Meta CAPI non configuré : événement Purchase non envoyé." };
  }
  const payload = {
    data: [
      {
        event_name: "Purchase",
        event_time: Math.floor(Date.now() / 1000),
        event_id: order.eventId,
        event_source_url: `${SITE_URL}/merci`,
        action_source: "website",
        user_data: {
          em: [hashEmail(order.email)],
        },
        custom_data: {
          currency: "EUR",
          value: order.amountCents / 100,
          content_name: "conte-noel",
          order_id: order.id,
        },
      },
    ],
    ...(opts?.testEventCode || process.env.META_CAPI_TEST_EVENT_CODE
      ? { test_event_code: opts?.testEventCode || process.env.META_CAPI_TEST_EVENT_CODE }
      : {}),
  };
  const res = await fetch(`https://graph.facebook.com/v21.0/${pixelId}/events?access_token=${token}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text();
    return { ok: false, detail: `CAPI ${res.status} ${text.slice(0, 200)}` };
  }
  return { ok: true, detail: "Purchase CAPI envoyé" };
}
