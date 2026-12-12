import { expect, test } from "@playwright/test";
import { RECIPIENT_CHOICES } from "../lib/funnel.ts";

test("home : film 3D, 12 destinataires, CTA au premier écran SE", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  await page.getByTestId("cookies-reject").click({ timeout: 8_000 }).catch(() => undefined);

  await expect(page.locator("video")).toHaveCount(0);
  await expect(page.getByTestId("hero-video")).toHaveCount(0);
  await expect(page.getByTestId("hero-still")).toBeVisible();
  await expect(page.getByTestId("hero-still")).toHaveAttribute("src", "/stills/hero-living-room.jpg");
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  const cta = page.getByTestId("cta-primary").first();
  await expect(cta).toContainText("Créer mon film");
  await expect(cta).toBeInViewport();
  await expect(cta).toHaveCSS("background-color", "rgb(27, 77, 54)");
  await expect(page.getByTestId("hero-accent")).toHaveCSS("color", "rgb(200, 16, 46)");
  await expect(page.getByTestId("deadline-banner")).toHaveCSS("background-color", "rgb(27, 77, 54)");
  const frame = page.locator(".page-frame").first();
  await expect(frame).toHaveCSS("background-color", "rgb(27, 77, 54)");
  await expect(page.getByTestId("hero-still")).toBeInViewport();
  await expect(page.getByText("Nous avons généré cet extrait de démonstration par IA")).toHaveCount(0);
  await expect(page.getByText("Voici à quoi ressemblera votre film")).toHaveCount(0);

  await expect(page.getByText("sosie")).toHaveCount(0);
  await expect(page.getByText("figures de papier")).toHaveCount(0);
  await expect(page.getByText(/1800/)).toHaveCount(0);
  await expect(page.getByText(/films livrés/i)).toHaveCount(0);

  await expect(page.getByTestId("delivered-label")).toHaveText("Aperçu gratuit · Satisfait ou on refait le film");
  await expect(page.getByTestId("review-summary")).toHaveCount(0);
  await expect(page.getByTestId("tester-avatars")).toHaveCount(0);
  await expect(page.getByTestId("tester-reviews-empty")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Avis de nos premiers testeurs" })).toBeVisible();

  await expect(page.getByTestId("home-recipients")).toBeVisible();
  for (const id of RECIPIENT_CHOICES) {
    await expect(page.getByTestId(`recipient-card-${id}`)).toBeVisible();
  }

  await expect(page.getByTestId("photo-to-3d")).toBeVisible();
  await expect(page.getByTestId("photo-to-3d-pair-lea")).toBeVisible();
  await expect(page.getByTestId("photo-to-3d-pair-paul")).toBeVisible();
  await expect(page.getByTestId("photo-to-3d-pair-soon")).toBeVisible();
  await expect(page.getByTestId("photo-to-3d-empty")).toHaveCount(2);
  await expect(page.getByTestId("still-carousel")).toBeVisible();
  await expect(page.getByTestId("still-carousel").locator("img").first()).toHaveAttribute("src", /\/stills\//);
  await expect(page.getByRole("heading", { name: "Nous livrons pour le 24", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Vos questions" })).toBeVisible();
});

test("funnel : pas d'illustration cassée tant que la branche assets n'est pas là", async ({ page }) => {
  await page.goto("/creer");
  await page.getByTestId("cookies-reject").click({ timeout: 8_000 }).catch(() => undefined);
  await expect(page.getByTestId("step-destinataire")).toBeVisible();
  await page.waitForLoadState("networkidle");
  await expect(page.getByTestId("funnel-illustration")).toHaveCount(0);
});

test("admin : le formulaire d'avis testeurs est là", async ({ page }) => {
  await page.goto("/admin");
  await page.getByTestId("cookies-reject").click({ timeout: 8_000 }).catch(() => undefined);
  await page.getByTestId("admin-password").fill("test-admin");
  await page.getByRole("button", { name: "Entrer" }).click();
  await expect(page.getByTestId("admin-testimonials")).toBeVisible();
  await expect(page.getByTestId("testimonial-form")).toBeVisible();
});
