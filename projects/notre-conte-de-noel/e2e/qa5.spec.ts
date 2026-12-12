import { expect, test, type Page } from "@playwright/test";
import { DRAFT_STORAGE_KEY, EMPTY_DRAFT } from "../lib/funnel.ts";

async function dismissCookies(page: Page) {
  try {
    await page.getByTestId("cookies-reject").click({ timeout: 8_000 });
  } catch {
    // déjà choisi
  }
}

function seedDraft(page: Page, extra: Record<string, unknown> = {}) {
  return page.addInitScript(
    ({ key, draft }) => {
      window.localStorage.setItem(key, JSON.stringify(draft));
    },
    {
      key: DRAFT_STORAGE_KEY,
      draft: {
        ...EMPTY_DRAFT,
        extras: { ...EMPTY_DRAFT.extras },
        portraits: {},
        recipient: "mari",
        recipientFirstName: "Léa",
        buyerFirstName: "Paul",
        ...extra,
      },
    },
  );
}

test("funnel : chrome compact, dénominateur fixe, photo, upsells, e-mail", async ({ page }) => {
  await page.goto("/creer");
  await dismissCookies(page);
  await expect(page.getByTestId("funnel-chrome")).toBeVisible();
  await expect(page.getByTestId("step-progress")).toBeVisible();
  await expect(page.locator("header")).toHaveCount(0);
  await expect(page.getByText("Commandez avant le 21 décembre, 23 h 59. Livraison avant midi le 24.")).toHaveCount(0);
  const first = await page.getByTestId("step-progress").innerText();
  expect(first).toMatch(/Étape 1 sur \d+/);
  const total = Number(first.match(/sur (\d+)/)?.[1] ?? 0);
  expect(total).toBeGreaterThan(8);

  await seedDraft(page);
  await page.goto("/questions/photo");
  await expect(page.getByTestId("step-photo")).toBeVisible();
  const atPhoto = await page.getByTestId("step-progress").innerText();
  const totalPhoto = Number(atPhoto.match(/sur (\d+)/)?.[1] ?? 0);
  const font = await page.getByTestId("photo-privacy").evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(font).toBeGreaterThanOrEqual(14);
  await expect(page.getByTestId("photo-example")).toBeVisible();

  await page.getByTestId("skip-photo").click();
  await expect(page.getByTestId("step-prenom-destinataire")).toBeVisible();
  const afterPhoto = await page.getByTestId("step-progress").innerText();
  const totalAfter = Number(afterPhoto.match(/sur (\d+)/)?.[1] ?? 0);
  expect(totalAfter).toBe(totalPhoto);

  await page.goto("/questions/rire-detail");
  await expect(page.getByTestId("chips-rire-detail")).toBeVisible();
  await expect(page.locator("textarea")).toHaveCount(0);
  await expect(page.getByTestId("chip-Autre")).toBeVisible();
  await page.getByTestId("chip-Autre").click();
  await expect(page.getByTestId("input-rire-detail")).toBeVisible();
  await page.getByTestId("input-rire-detail").fill("Le voisin trop pressé");
  await page.getByTestId("funnel-next").click();
  await expect(page.getByTestId("step-present")).toBeVisible();
  await page.getByTestId("funnel-back").click();
  await expect(page.getByTestId("input-rire-detail")).toHaveValue("Le voisin trop pressé");

  await page.goto("/questions/chanson");
  await expect(page.getByTestId("upsell-song-yes")).toBeVisible();
  await expect(page.getByTestId("upsell-song-yes")).toHaveClass(/bg-primary/);
  await expect(page.getByTestId("upsell-song-no")).toHaveClass(/underline/);
  await expect(page.getByTestId("upsell-song-no")).toHaveText("Non merci");

  await page.goto("/questions/email");
  await expect(page.getByRole("heading", { name: "Votre e-mail" }).or(page.getByText("Votre e-mail", { exact: true }))).toBeVisible();
  await expect(page.getByTestId("input-email")).toBeVisible();
  await expect(page.getByTestId("input-email-confirm")).toHaveAttribute("type", "hidden");
});

test("portraits : cadre plein et barre par personnage", async ({ page }) => {
  await page.route("**/api/portraits", async (route) => {
    await new Promise((r) => setTimeout(r, 400));
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'><rect width='10' height='10' fill='#c8102e'/></svg>",
      }),
    });
  });
  await seedDraft(page, { recipientFirstName: "Léa", buyerFirstName: "Paul" });
  await page.goto("/questions/portraits");
  await expect(page.getByTestId("portrait-progress-label")).toBeVisible();
  await expect(page.getByTestId("portrait-frame-recipient")).toBeVisible();
  await expect(page.getByTestId("portrait-bar-recipient")).toBeVisible();
  await expect(page.getByTestId("portrait-recipient").locator("img")).toBeVisible({ timeout: 15_000 });
});

test("/offre : cartes, logos de paiement, garantie", async ({ page, request }) => {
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
  expect(preview.ok(), await preview.text()).toBeTruthy();
  const { id } = (await preview.json()) as { id: string };
  await page.goto(`/offre?id=${id}`);
  await dismissCookies(page);
  await expect(page.getByTestId("offer-guarantee")).toHaveText("Aperçu gratuit · Satisfait ou on refait le film");
  await expect(page.getByTestId("payment-marks")).toBeVisible();
  await expect(page.getByTestId("payment-marks")).toHaveAttribute("aria-label", /Visa/);
  const nativeRadios = page.locator('input[type="radio"]:not(.sr-only)');
  await expect(nativeRadios).toHaveCount(0);
  await page.getByTestId("duration-180").evaluate((el) => (el as HTMLInputElement).click());
  await expect(page.getByTestId("duration-180")).toBeChecked();
});

test("médiateur : plus de [À COMPLÉTER] sur /cgv et /retractation", async ({ page }) => {
  await page.goto("/cgv");
  await expect(page.getByText("[À COMPLÉTER")).toHaveCount(0);
  await expect(page.getByText(/en cours de désignation/)).toBeVisible();
  await page.goto("/retractation");
  await expect(page.getByText("[À COMPLÉTER")).toHaveCount(0);
  await expect(page.getByText(/en cours de désignation/)).toBeVisible();
});
