import { expect, test } from "@playwright/test";
import { checkoutMode } from "../lib/checkout-policy.ts";

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

test("1. l'étape photo envoie le fichier et affiche photo-stored", async ({ page, request }) => {
  const upload = await request.post("/api/upload", {
    multipart: {
      file: { name: "portrait.png", mimeType: "image/png", buffer: PNG },
    },
  });
  expect(upload.ok()).toBeTruthy();
  const body = (await upload.json()) as { path?: string };
  expect(body.path).toBeTruthy();

  await page.goto("/creer");
  await page.getByTestId("cookies-reject").click({ timeout: 8_000 }).catch(() => undefined);
  await page.getByTestId("chip-Mon / ma partenaire").click();
  await expect(page.getByTestId("step-occasion")).toBeVisible();
  await page.goto("/questions/photo");
  await page.getByTestId("input-photo").setInputFiles({
    name: "portrait.png",
    mimeType: "image/png",
    buffer: PNG,
  });
  await expect(page.getByTestId("photo-stored")).toBeVisible();
});

test("2. sans Stripe : mock hors prod, 503 en production", () => {
  expect(checkoutMode({ NODE_ENV: "development" })).toBe("mock");
  expect(checkoutMode({ NODE_ENV: "production" })).toBe("unavailable");
  expect(checkoutMode({ NODE_ENV: "production", STRIPE_SECRET_KEY: "sk_test" })).toBe("stripe");
});

test("3. enfant : pas de « depuis combien de temps » ni « au travail »", async ({ page }) => {
  await page.goto("/creer");
  await page.getByTestId("cookies-reject").click({ timeout: 8_000 }).catch(() => undefined);
  await page.getByTestId("chip-Un enfant").click();
  await expect(page.getByTestId("step-occasion")).toBeVisible();
  await page.getByTestId("chip-Noël").click();
  await expect(page.getByTestId("step-duree")).toBeVisible();
  await expect(page.getByText("Quel âge a l'enfant ?")).toBeVisible();
  await expect(page.getByText("Depuis combien de temps ?")).toHaveCount(0);
  await page.getByTestId("chip-4 à 6 ans").click();
  await expect(page.getByTestId("step-lieu")).toBeVisible();
  await expect(page.getByTestId("chip-À la maison")).toBeVisible();
  await expect(page.getByTestId("chip-Au travail")).toHaveCount(0);
  await expect(page.getByText("Où l'histoire a-t-elle commencé ?")).toHaveCount(0);
});
