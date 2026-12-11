"use client";

import { useEffect } from "react";
import { CONSENT_STORAGE_KEY } from "@/lib/funnel";
import { marketingAllowed, parseCookieChoice } from "@/lib/consent";
import { pixelPurchase } from "@/lib/meta-events";

export function PurchasePixel({ id, amountCents }: { id: string; amountCents: number }) {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const event = pixelPurchase({ id, amountCents });

  useEffect(() => {
    if (!pixelId) return;
    if (!marketingAllowed(parseCookieChoice(window.localStorage.getItem(CONSENT_STORAGE_KEY)))) return;
    const w = window as Window & { fbq?: (...args: unknown[]) => void };
    if (!w.fbq) return;
    w.fbq("track", "Purchase", { value: event.value, currency: event.currency, order_id: event.order_id }, { eventID: event.eventID });
  }, [pixelId, event.value, event.currency, event.order_id, event.eventID]);

  return (
    <span
      hidden
      data-testid="purchase-event"
      data-event-id={event.eventID}
      data-value={String(event.value)}
      data-currency={event.currency}
    />
  );
}
