import assert from "node:assert/strict";
import test from "node:test";
import { EMPTY_DRAFT } from "./funnel.ts";
import { capiPayload, hashEmail, sendCapiEvent, sendPurchaseCapi } from "./meta.ts";
import { pixelInitiateCheckout, pixelPurchase, purchaseEventId } from "./meta-events.ts";
import { createOrderInput } from "./orders.ts";
import { EMPTY_UTM } from "./utm.ts";

function sampleOrder() {
  return createOrderInput({
    email: "Paul@Instatech.fr",
    draft: { ...EMPTY_DRAFT, recipientFirstName: "Léa" },
    previewSvg: "<svg />",
    utm: { ...EMPTY_UTM, fbp: "fb.1.1.pixel", fbc: "fb.1.2.click", utm_campaign: "couple-deadline" },
    clientIp: "203.0.113.10",
    userAgent: "Playwright",
  });
}

test("event_id Pixel et CAPI = id de commande", () => {
  const order = sampleOrder();
  assert.equal(order.eventId, order.id);
  assert.equal(purchaseEventId(order), order.id);
  const pixel = pixelPurchase(order);
  const capi = capiPayload(order, "Purchase", "https://www.instatech.fr/merci");
  assert.equal(pixel.eventID, order.id);
  assert.equal(capi.event_id, order.id);
  assert.equal(pixel.currency, "EUR");
  assert.equal(capi.custom_data.currency, "EUR");
  assert.equal(pixel.value, capi.custom_data.value);
  assert.equal(pixelInitiateCheckout(order).eventID, order.id);
});

test("CAPI Purchase embarque fbp/fbc/ip/ua et e-mail haché", () => {
  const order = sampleOrder();
  const capi = capiPayload(order, "Purchase", "https://www.instatech.fr/merci");
  const user = capi.user_data as Record<string, unknown>;
  assert.deepEqual(user.em, [hashEmail("paul@instatech.fr")]);
  assert.equal(user.fbp, "fb.1.1.pixel");
  assert.equal(user.fbc, "fb.1.2.click");
  assert.equal(user.client_ip_address, "203.0.113.10");
  assert.equal(user.client_user_agent, "Playwright");
});

test("Purchase CAPI ignoré si la commande n'est pas payée", async () => {
  const result = await sendPurchaseCapi(sampleOrder(), {
    fetchImpl: async () => {
      throw new Error("réseau interdit");
    },
  });
  assert.equal(result.skipped, true);
  assert.match(result.detail, /non payée/);
});

test("sans clés Meta, CAPI ne part pas", async () => {
  const prev = { pix: process.env.NEXT_PUBLIC_META_PIXEL_ID, tok: process.env.META_CAPI_TOKEN };
  delete process.env.NEXT_PUBLIC_META_PIXEL_ID;
  delete process.env.META_CAPI_TOKEN;
  try {
    const unpaidSkip = await sendPurchaseCapi(sampleOrder(), {
      fetchImpl: async () => {
        throw new Error("réseau interdit");
      },
    });
    assert.equal(unpaidSkip.skipped, true);
    const paid = sampleOrder();
    paid.status = "paid";
    paid.paidAt = new Date().toISOString();
    const result = await sendPurchaseCapi(paid, {
      fetchImpl: async () => {
        throw new Error("réseau interdit");
      },
    });
    assert.equal(result.skipped, true);
    assert.match(result.detail, /non configuré/);
  } finally {
    if (prev.pix) process.env.NEXT_PUBLIC_META_PIXEL_ID = prev.pix;
    else delete process.env.NEXT_PUBLIC_META_PIXEL_ID;
    if (prev.tok) process.env.META_CAPI_TOKEN = prev.tok;
    else delete process.env.META_CAPI_TOKEN;
  }
});

test("CAPI mocké : même event_id que le pixel, pas d'appel réel", async () => {
  const prev = { pix: process.env.NEXT_PUBLIC_META_PIXEL_ID, tok: process.env.META_CAPI_TOKEN };
  process.env.NEXT_PUBLIC_META_PIXEL_ID = "1234567890";
  process.env.META_CAPI_TOKEN = "fake-token";
  const order = sampleOrder();
  let body = "";
  try {
    order.status = "paid";
    order.paidAt = new Date().toISOString();
    const purchase = await sendCapiEvent(order, "Purchase", {
      fetchImpl: async (_url, init) => {
        body = String(init?.body ?? "");
        return new Response("{}", { status: 200 });
      },
    });
    const ic = await sendCapiEvent(order, "InitiateCheckout", {
      fetchImpl: async () => new Response("{}", { status: 200 }),
    });
    const parsed = JSON.parse(body) as { data: { event_id: string; event_name: string }[] };
    assert.equal(purchase.event_id, order.id);
    assert.equal(ic.event_id, order.id);
    assert.equal(parsed.data[0].event_id, pixelPurchase(order).eventID);
    assert.equal(parsed.data[0].event_name, "Purchase");
    assert.equal(purchase.ok, true);
  } finally {
    if (prev.pix) process.env.NEXT_PUBLIC_META_PIXEL_ID = prev.pix;
    else delete process.env.NEXT_PUBLIC_META_PIXEL_ID;
    if (prev.tok) process.env.META_CAPI_TOKEN = prev.tok;
    else delete process.env.META_CAPI_TOKEN;
  }
});
