import { expect, test } from "@playwright/test";
import { isExpressOpen, isStandardOpen } from "../lib/calendar.ts";
import { checkoutMode } from "../lib/checkout-policy.ts";
import { DRAFT_STORAGE_KEY, EMPTY_DRAFT } from "../lib/funnel.ts";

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
  await page.getByTestId("chip-Mon mari").click();
  await expect(page.getByTestId("step-occasion")).toBeVisible();
  await page.goto("/questions/photo");
  await page.getByTestId("consent-photo").check();
  await page.getByTestId("input-photo").setInputFiles({
    name: "portrait.png",
    mimeType: "image/png",
    buffer: PNG,
  });
  await expect(page.getByTestId("photo-stored")).toBeVisible();
  await expect(page.getByTestId("photo-change-0")).toBeVisible();
  await expect(page.getByTestId("photo-remove-0")).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("photo-stored")).toBeVisible();
});

test("2. sans Stripe : mock hors prod, 503 en production", () => {
  expect(checkoutMode({ NODE_ENV: "development" })).toBe("mock");
  expect(checkoutMode({ NODE_ENV: "production" })).toBe("unavailable");
  expect(checkoutMode({ NODE_ENV: "production", STRIPE_SECRET_KEY: "sk_test" })).toBe("stripe");
});

test("3. enfant : pas de « depuis combien de temps » ni « au travail »", async ({ page }) => {
  await page.addInitScript(
    ({ key, draft }) => {
      window.localStorage.setItem(key, JSON.stringify(draft));
    },
    {
      key: DRAFT_STORAGE_KEY,
      draft: { ...EMPTY_DRAFT, extras: { ...EMPTY_DRAFT.extras }, portraits: {}, recipient: "enfants" },
    },
  );
  await page.goto("/questions/duree");
  await page.getByTestId("cookies-reject").click({ timeout: 8_000 }).catch(() => undefined);
  await expect(page.getByTestId("step-duree")).toBeVisible();
  await expect(page.getByText("Quel âge a l'enfant ?")).toBeVisible();
  await expect(page.getByText("Depuis combien de temps ?")).toHaveCount(0);
  await page.getByTestId("chip-4 à 6 ans").click();
  await expect(page.getByTestId("step-univers")).toBeVisible();
  await page.getByTestId("chip-Étoiles").click();
  await expect(page.getByTestId("step-doudou")).toBeVisible();
  await page.getByTestId("chip-Doudou").click();
  await expect(page.getByTestId("step-lieu")).toBeVisible();
  await expect(page.getByTestId("chip-À la maison")).toBeVisible();
  await expect(page.getByTestId("chip-Au travail")).toHaveCount(0);
  await expect(page.getByText("Où l'histoire a-t-elle commencé ?")).toHaveCount(0);
});

test("7. parcours hors couple : 308 vers /offrir-a-couple", async ({ page }) => {
  for (const path of ["/offrir-a-enfants", "/offrir-a-maman", "/offrir-a-grands-parents"]) {
    const res = await page.goto(path);
    expect(res?.url() ?? page.url()).toMatch(/\/offrir-a-couple\/?$/);
  }
  const creer = await page.goto("/creer?destinataire=enfants");
  const landed = new URL(creer?.url() ?? page.url());
  expect(landed.pathname.replace(/\/$/, "")).toBe("/offrir-a-couple");
  expect(landed.searchParams.get("destinataire")).toBeNull();
});

test("8. Film sous 24 h, clôture le 21 à 23 h 59, pas d'Express affiché", async ({ page }) => {
  expect(isStandardOpen(new Date("2026-12-21T23:00:00+01:00"))).toBe(true);
  expect(isExpressOpen(new Date("2026-12-22T12:00:00+01:00"))).toBe(true);
  expect(isExpressOpen(new Date("2026-12-21T12:00:00+01:00"))).toBe(false);
  await page.goto("/");
  await expect(page.getByText(/21 décembre/).first()).toBeVisible();
  await expect(page.getByText(/sous 24 h/).first()).toBeVisible();
  await page.goto("/aide");
  await expect(page.getByText(/Vous recevez votre film sous 24 h/).first()).toBeVisible();
  await expect(page.getByText(/22 et 23 décembre/)).toHaveCount(0);
  await page.goto("/creer");
  await page.getByTestId("cookies-reject").click({ timeout: 8_000 }).catch(() => undefined);
  await page.getByTestId("chip-Mon mari").click();
  await page.goto("/questions/livre");
  await expect(page.getByTestId("step-portraits")).toBeVisible();
  await page.getByTestId("funnel-next").click();
  await expect(page.getByTestId("step-email")).toBeVisible();
  await page.getByTestId("input-email").fill("paul@instatech.fr");
  await expect(page.getByTestId("input-email-confirm")).toHaveValue("paul@instatech.fr");
  await page.getByTestId("consent-preview-email").check();
  await page.getByTestId("funnel-next").click();
  await expect(page.getByTestId("page-apercu")).toBeVisible();
  await expect(page.getByTestId("poster-watermark")).toHaveText("Aperçu");
  await page.getByTestId("cta-primary").click();
  await expect(page.getByTestId("offer-calendar")).toContainText("21 décembre");
  await expect(page.getByTestId("extra-express")).toHaveCount(0);
  await expect(page.getByTestId("extra-song")).toHaveCount(0);
  await expect(page.getByTestId("extra-book")).toHaveCount(0);
  await expect(page.getByTestId("duration-pack")).toHaveCount(0);
  await expect(page.getByText("Le conte complet")).toHaveCount(0);
});

test("hero : vidéo autoplay muette ou poster", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("cookies-reject").click({ timeout: 8_000 }).catch(() => undefined);
  await expect(page.getByTestId("hero-video").or(page.getByTestId("hero-still"))).toBeVisible();
  await expect(page.getByText("Nous avons généré cet extrait de démonstration par IA")).toHaveCount(0);
  await expect(page.getByTestId("photo-to-3d-pair-lea")).toContainText("Léa");
  await expect(page.getByTestId("photo-to-3d-pair-paul")).toContainText("Paul");
});
