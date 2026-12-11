import { expect, test } from "@playwright/test";
import { EMPTY_DRAFT } from "../lib/funnel.ts";

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

function isJson(res: { headers: () => Record<string, string> }): boolean {
  return (res.headers()["content-type"] || "").includes("application/json");
}

test("B-01 / B-03 : upload et preview répondent du JSON (sans Supabase)", async ({ request }) => {
  expect(process.env.SUPABASE_URL || "").toBe("");
  expect(process.env.SUPABASE_SERVICE_ROLE_KEY || "").toBe("");

  const upload = await request.post("/api/upload", {
    multipart: {
      file: { name: "portrait.png", mimeType: "image/png", buffer: PNG },
    },
  });
  expect(isJson(upload)).toBeTruthy();
  const uploadBody = await upload.json();
  expect(upload.ok()).toBeTruthy();
  expect(uploadBody.path).toBeTruthy();
  expect(JSON.stringify(uploadBody)).not.toMatch(/\/var\/task|\.data\/photos|ENOENT/);

  const preview = await request.post("/api/preview", {
    data: {
      draft: {
        ...EMPTY_DRAFT,
        email: "paul@instatech.fr",
        emailConfirm: "paul@instatech.fr",
        previewOptIn: true,
        recipientFirstName: "Léa",
      },
    },
  });
  expect(isJson(preview)).toBeTruthy();
  const previewBody = (await preview.json()) as { id?: string; error?: string };
  expect(preview.ok()).toBeTruthy();
  expect(previewBody.id).toBeTruthy();
  expect(JSON.stringify(previewBody)).not.toMatch(/\/var\/task|ENOENT|Unexpected end of JSON input/);
});

test("admin/approve sans session → 401 JSON", async ({ request }) => {
  const empty = await request.post("/api/admin/approve", {
    headers: { "content-type": "application/json" },
  });
  expect(isJson(empty)).toBeTruthy();
  expect(empty.status()).toBe(401);
  expect((await empty.json()).error).toBeTruthy();

  const withKind = await request.post("/api/admin/approve", { data: { kind: "scenario", orderId: "x" } });
  expect(isJson(withKind)).toBeTruthy();
  expect(withKind.status()).toBe(401);
});

test("Purchase pixel seulement si la commande est payée", async ({ page, request }) => {
  const preview = await request.post("/api/preview", {
    data: {
      draft: {
        ...EMPTY_DRAFT,
        email: "paul@instatech.fr",
        emailConfirm: "paul@instatech.fr",
        previewOptIn: true,
        recipientFirstName: "Léa",
      },
    },
  });
  const { id } = (await preview.json()) as { id: string };

  await page.goto(`/merci?id=${id}`);
  await expect(page.getByTestId("page-merci-unpaid")).toBeVisible();
  await expect(page.getByText("commande est confirmée")).toHaveCount(0);
  await expect(page.getByTestId("purchase-event")).toHaveCount(0);

  const pay = await request.post("/api/checkout", {
    data: {
      orderId: id,
      duration: "180",
      extras: {},
      immediate: true,
      waive: true,
    },
  });
  expect(pay.ok()).toBeTruthy();
  await page.goto(`/merci?id=${id}`);
  await expect(page.getByTestId("page-merci")).toBeVisible();
  await expect(page.getByText("commande est confirmée")).toBeVisible();
  await expect(page.getByTestId("purchase-event")).toHaveAttribute("data-event-id", id);
});

test("offrir-a-couple : plus de « six minutes », délais 24 h / 24 décembre", async ({ page }) => {
  await page.goto("/offrir-a-couple");
  await expect(page.getByText("six minutes")).toHaveCount(0);
  await expect(page.getByText("sous 24 h")).toBeVisible();
  await expect(page.getByText("midi le 24 décembre")).toBeVisible();
});
