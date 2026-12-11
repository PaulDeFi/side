import { expect, test } from "@playwright/test";
import { RECIPIENT_CHOICES } from "../lib/funnel.ts";

test("home : film 3D, 12 destinataires, CTA au premier écran SE", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  await page.getByTestId("cookies-reject").click({ timeout: 8_000 }).catch(() => undefined);

  await expect(page.getByTestId("hero-video")).toBeVisible();
  await expect(page.getByTestId("hero-video")).toHaveJSProperty("muted", true);
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  const cta = page.getByTestId("cta-primary").first();
  await expect(cta).toHaveText("Créer mon film");
  await expect(cta).toBeInViewport();

  await expect(page.getByText("sosie")).toHaveCount(0);
  await expect(page.getByText("figures de papier")).toHaveCount(0);

  await expect(page.getByTestId("home-recipients")).toBeVisible();
  for (const id of RECIPIENT_CHOICES) {
    await expect(page.getByTestId(`recipient-card-${id}`)).toBeVisible();
  }

  await expect(page.getByTestId("photo-to-3d")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Nous livrons pour le 24", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Vos questions" })).toBeVisible();
});
