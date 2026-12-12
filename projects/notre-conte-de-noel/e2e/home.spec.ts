import { expect, test } from "@playwright/test";
import { visibleRecipients } from "../lib/funnel.ts";
import { dismissCookies } from "./dismiss-cookies.ts";

test("home : film 3D, destinataires couple, CTA au premier écran SE", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  await dismissCookies(page);

  await expect(page.getByTestId("hero-video").or(page.getByTestId("hero-still"))).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  const cta = page.getByTestId("cta-primary").first();
  await expect(cta).toContainText("Créer mon film");
  await expect(cta).toBeInViewport();
  await expect(cta).toHaveCSS("background-color", "rgb(27, 77, 54)");
  await expect(page.getByTestId("hero-accent")).toHaveCSS("color", "rgb(200, 16, 46)");
  await expect(page.getByTestId("deadline-banner")).toHaveCSS("background-color", "rgb(27, 77, 54)");
  const frame = page.locator(".page-frame").first();
  await expect(frame).toHaveCSS("background-color", "rgb(27, 77, 54)");
  await expect(page.getByTestId("hero-video").or(page.getByTestId("hero-still"))).toBeInViewport();
  await expect(page.getByText("Nous avons généré cet extrait de démonstration par IA")).toHaveCount(0);
  await expect(page.getByText("Voici à quoi ressemblera votre film")).toHaveCount(0);

  await expect(page.getByText("sosie")).toHaveCount(0);
  await expect(page.getByText("figures de papier")).toHaveCount(0);
  await expect(page.getByText(/1800/)).toHaveCount(0);
  await expect(page.getByText(/films livrés/i)).toHaveCount(0);

  await expect(page.getByTestId("delivered-label")).toHaveText("Aperçu gratuit · Satisfait ou on refait le film");
  await expect(page.getByTestId("review-summary")).toHaveCount(0);
  await expect(page.getByTestId("tester-avatars")).toHaveCount(0);
  await expect(page.getByTestId("tester-reviews-empty")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Avis de nos premiers testeurs" })).toHaveCount(0);

  await expect(page.getByTestId("home-recipients")).toBeVisible();
  for (const id of visibleRecipients()) {
    await expect(page.getByTestId(`recipient-card-${id}`)).toBeVisible();
  }
  await expect(page.getByTestId("recipient-card-enfants")).toHaveCount(0);

  await expect(page.getByText("Bientôt")).toHaveCount(0);
  await expect(page.getByText("La 3e paire arrive")).toHaveCount(0);
  await expect(page.getByTestId("photo-to-3d")).toBeVisible();
  await expect(page.getByTestId("photo-to-3d-pair-lea")).toBeVisible();
  await expect(page.getByTestId("photo-to-3d-pair-paul")).toBeVisible();
  await expect(page.getByTestId("photo-to-3d-pair-couple-d")).toBeVisible();
  await expect(page.getByTestId("photo-to-3d-pair-couple-e")).toBeVisible();
  await expect(page.getByText("Couple D")).toHaveCount(0);
  await expect(page.getByText("Couple E")).toHaveCount(0);
  await expect(page.getByTestId("photo-to-3d-pair-couple-f")).toHaveCount(0);
  await expect(page.getByTestId("photo-to-3d-pair-soon")).toHaveCount(0);
  await expect(page.getByTestId("photo-to-3d-empty")).toHaveCount(0);
  for (const id of ["couple-chloe-maxime", "couple-maya-kevin", "couple-clara-louis"]) {
    await expect(page.getByTestId(`photo-to-3d-pair-${id}`)).toBeVisible();
  }
  await expect(page.getByTestId("before-after")).toBeVisible();
  await page.getByTestId("before-after-range").fill("20");
  await expect(page.getByTestId("home-privacy")).toContainText("Vos données restent privées");
  await expect(page.getByText("Et pour finir, votre dédicace")).toHaveCount(0);
  await expect(page.getByTestId("still-carousel")).toBeVisible();
  await expect(page.getByTestId("still-carousel").locator("img").first()).toHaveAttribute(
    "src",
    /funnel\/home\/|funnel%2Fhome%2F/,
  );
  await expect(page.getByText("Le conte complet")).toHaveCount(0);
  await expect(page.getByText(/79,90/)).toHaveCount(0);
  await expect(page.getByTestId("pricing-pack")).toHaveCount(0);
  await expect(page.getByTestId("pricing-extras")).toHaveCount(0);
  await expect(page.getByText("Chanson au générique")).toHaveCount(0);
  await expect(page.getByText("Livre illustré PDF")).toHaveCount(0);
  await expect(page.getByText("Lettre lue par la narratrice")).toHaveCount(0);
  await expect(page.getByText("Enfant supplémentaire")).toHaveCount(0);
  await expect(page.getByTestId("pricing-90")).toBeVisible();
  await expect(page.getByTestId("pricing-120")).toBeVisible();
  await expect(page.getByTestId("pricing-180")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Vous recevez votre film sous 24 h", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Vos questions" })).toBeVisible();
  await expect(page.getByText(/autorité parentale/i)).toHaveCount(0);
  const homeBanner = page.getByTestId("deadline-banner");
  await expect(homeBanner).toBeVisible();
  const homeBox = await homeBanner.evaluate((el) => ({
    clientWidth: el.clientWidth,
    scrollWidth: el.scrollWidth,
  }));
  expect(homeBox.scrollWidth).toBeLessThanOrEqual(homeBox.clientWidth + 1);
});

test("footer compact sur iPhone SE, pas Offrir à", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  await dismissCookies(page);
  const footer = page.getByTestId("site-footer");
  await footer.scrollIntoViewIfNeeded();
  await expect(footer.getByText("Offrir à")).toHaveCount(0);
  const cgv = footer.getByRole("link", { name: "CGV" });
  await expect(cgv).toBeVisible();
  expect((await cgv.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
  const box = await footer.boundingBox();
  expect(box?.height ?? 999).toBeLessThanOrEqual(280);
});

test("bandeau de délai : tout le texte tient sur iPhone SE", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/aide");
  await dismissCookies(page);
  const banner = page.getByTestId("site-deadline-banner");
  await expect(banner).toBeVisible();
  await expect(banner).toContainText("21 décembre");
  await expect(banner).toContainText("24");
  const box = await banner.evaluate((el) => ({
    clientWidth: el.clientWidth,
    scrollWidth: el.scrollWidth,
    clientHeight: el.clientHeight,
    scrollHeight: el.scrollHeight,
  }));
  expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth + 1);
  expect(box.scrollHeight).toBeLessThanOrEqual(box.clientHeight + 1);
});

test("header iPhone SE : logo et CTA sur une seule ligne", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  await dismissCookies(page);
  const header = page.locator("header").first();
  const cta = page.getByTestId("header-cta");
  await expect(header).toBeVisible();
  await expect(cta).toBeVisible();
  const headerBox = await header.boundingBox();
  const ctaBox = await cta.boundingBox();
  expect(headerBox).toBeTruthy();
  expect(ctaBox).toBeTruthy();
  expect(headerBox!.height).toBeLessThan(72);
  expect(ctaBox!.y + ctaBox!.height).toBeLessThanOrEqual(headerBox!.y + headerBox!.height + 2);
  expect(ctaBox!.x + ctaBox!.width).toBeLessThanOrEqual(headerBox!.x + headerBox!.width + 2);
});

test("nav Tarifs : au moins 44×44", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await dismissCookies(page);
  const tarifs = page.getByTestId("nav-tarifs");
  await expect(tarifs).toBeVisible();
  const box = await tarifs.evaluate((el) => el.getBoundingClientRect());
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.width).toBeGreaterThanOrEqual(44);
});

test("funnel : tuiles destinataire avec image /funnel/<étape>/<option>.webp", async ({ page }) => {
  await page.goto("/creer");
  await dismissCookies(page);
  await expect(page.getByTestId("step-destinataire")).toBeVisible();
  await page.waitForLoadState("networkidle");
  await expect(page.getByTestId("funnel-illustration")).toHaveCount(0);
  await expect(page.getByTestId("chip-img-mari")).toHaveAttribute("src", "/funnel/destinataire/mari.webp");
  await expect(page.getByTestId("chip-img-mari")).toBeVisible();
});

test("admin : le formulaire d'avis testeurs est là", async ({ page }) => {
  await page.goto("/admin");
  await dismissCookies(page);
  await page.getByTestId("admin-password").fill("test-admin");
  await page.getByRole("button", { name: "Entrer" }).click();
  await expect(page.getByTestId("admin-testimonials")).toBeVisible();
  await expect(page.getByTestId("testimonial-form")).toBeVisible();
});
