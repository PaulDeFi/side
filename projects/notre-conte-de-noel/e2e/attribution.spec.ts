import { expect, test } from "@playwright/test";
import { EMPTY_DRAFT } from "../lib/funnel.ts";
import { checkoutMetadata } from "../lib/utm.ts";

const LANDING =
  "/?utm_source=meta&utm_medium=paid&utm_campaign=couple-deadline&utm_content=vid&utm_term=noel&fbclid=FbClick123&cid=111&asid=222&adid=333";

test("params ads survivent jusqu'au POST /api/checkout, metadata et event_id alignés", async ({
  page,
  request,
}) => {
  const capiCalls: { url: string; body: string }[] = [];
  await page.route("https://graph.facebook.com/**", async (route) => {
    capiCalls.push({ url: route.request().url(), body: route.request().postData() || "" });
    await route.fulfill({ status: 200, body: "{}" });
  });
  await page.route("https://connect.facebook.net/**", async (route) => {
    await route.fulfill({ status: 200, body: "window.fbq=window.fbq||function(){};" });
  });

  await page.goto(LANDING);
  await page.getByTestId("cookies-reject").click({ timeout: 8_000 }).catch(() => undefined);
  await page.goto("/creer");
  await page.goto("/aide");

  const stored = await page.evaluate(() => ({
    ls: window.localStorage.getItem("ncdn-utm"),
    cookie: document.cookie,
  }));
  expect(stored.ls).toBeTruthy();
  const utm = JSON.parse(stored.ls || "{}") as Record<string, string>;
  expect(utm.utm_source).toBe("meta");
  expect(utm.utm_campaign).toBe("couple-deadline");
  expect(utm.fbclid).toBe("FbClick123");
  expect(utm.cid).toBe("111");
  expect(utm.asid).toBe("222");
  expect(utm.adid).toBe("333");
  expect(stored.cookie).toContain("ncdn_attr");

  const preview = await request.post("/api/preview", {
    headers: { "x-forwarded-for": "203.0.113.10", "user-agent": "PlaywrightAttr" },
    data: {
      draft: {
        ...EMPTY_DRAFT,
        email: "paul@instatech.fr",
        emailConfirm: "paul@instatech.fr",
        previewOptIn: true,
        recipientFirstName: "Léa",
      },
      utm,
    },
  });
  expect(preview.ok()).toBeTruthy();
  const previewJson = (await preview.json()) as { id?: string };
  expect(previewJson.id).toBeTruthy();
  const orderId = previewJson.id as string;

  const checkout = await request.post("/api/checkout", {
    headers: { "x-forwarded-for": "203.0.113.10", "user-agent": "PlaywrightAttr" },
    data: {
      orderId,
      duration: "180",
      extras: {},
      immediate: true,
      waive: true,
      utm,
    },
  });
  expect(checkout.ok()).toBeTruthy();
  const pay = (await checkout.json()) as { url?: string };
  expect(pay.url).toContain(`/merci?id=${orderId}`);

  const meta = checkoutMetadata({
    id: orderId,
    eventId: orderId,
    utm: {
      utm_source: utm.utm_source,
      utm_medium: utm.utm_medium,
      utm_campaign: utm.utm_campaign,
      utm_content: utm.utm_content,
      utm_term: utm.utm_term,
      fbclid: utm.fbclid,
      cid: utm.cid,
      asid: utm.asid,
      adid: utm.adid,
      fbp: utm.fbp || "",
      fbc: utm.fbc || "",
    },
  });
  expect(meta.orderId).toBe(orderId);
  expect(meta.utm_campaign).toBe("couple-deadline");
  expect(meta.asid).toBe("222");
  expect(meta.adid).toBe("333");
  expect(Object.keys(meta).length).toBeLessThanOrEqual(50);
  for (const value of Object.values(meta)) expect(value.length).toBeLessThanOrEqual(500);

  await page.goto(`/merci?id=${orderId}`);
  await expect(page.getByTestId("page-merci")).toBeVisible();
  await expect(page.getByTestId("purchase-event")).toHaveAttribute("data-event-id", orderId);
  await expect(page.getByTestId("order-id")).toHaveText(orderId);

  expect(capiCalls.length).toBe(0);
});
