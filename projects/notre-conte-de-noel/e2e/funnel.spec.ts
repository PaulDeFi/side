import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

async function dismissCookies(page: Page) {
  try {
    await page.getByTestId("cookies-reject").click({ timeout: 8_000 });
  } catch {
    // déjà choisi, ou bannière absente
  }
}

async function chip(page: Page, label: string, nextStep: string) {
  await page.getByTestId(`chip-${label}`).click();
  await expect(page.getByTestId(`step-${nextStep}`)).toBeVisible();
}

async function next(page: Page) {
  await page.getByTestId("funnel-next").click();
}

async function maybeAppearance(page: Page, step: "apparence-1" | "apparence-2", then: string) {
  const appearance = page.getByTestId(`step-${step}`);
  const after = page.getByTestId(`step-${then}`);
  await expect(appearance.or(after)).toBeVisible();
  if (await appearance.isVisible()) {
    await page.getByTestId("chip-Bruns").click();
    await page.getByTestId("chip-Verts").click();
    await next(page);
    await expect(after).toBeVisible();
  }
}

async function runCoreFunnel(page: Page, shotDir: string, tag: string) {
  mkdirSync(shotDir, { recursive: true });
  await page.goto("/");
  await dismissCookies(page);
  await page.screenshot({ path: path.join(shotDir, `${tag}-home.png`), fullPage: true });
  await page.getByTestId("cta-primary").first().click();
  await expect(page.getByTestId("step-destinataire")).toBeVisible();

  await chip(page, "Mon mari", "occasion");
  await chip(page, "Noël", "duree");
  await chip(page, "1 à 5 ans", "lieu");
  await chip(page, "Au travail", "lieu-detail");
  await expect(page.getByTestId("chips-lieu-detail")).toBeVisible();
  await expect(page.getByTestId("chip-Dans la même équipe")).toHaveAttribute("data-option", "meme-equipe");
  await expect(
    page.getByTestId("chip-img-meme-equipe").or(page.getByTestId("chip-fallback-meme-equipe")),
  ).toBeVisible();
  await chip(page, "Dans la même équipe", "histoire");
  await chip(page, "Un regard", "histoire-detail");
  await chip(page, "Son regard", "rire");
  await chip(page, "Un cadeau raté", "rire-detail");
  await expect(page.getByTestId("chip-Nous deux")).toBeVisible();
  await expect(page.getByTestId("chip-Les enfants")).toHaveCount(0);
  await expect(page.getByTestId("chip-Les grands-parents")).toHaveCount(0);
  await expect(page.getByTestId("chip-Toute la famille")).toHaveCount(0);
  await page.getByTestId("chip-Nous deux").click();
  await expect(page.getByTestId("funnel-next")).toBeVisible();
  await next(page);
  await expect(page.getByTestId("step-rire-what")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByText(/Que s.est-il passé/)).toBeVisible();
  await expect(page.getByTestId("chip-Autre")).toBeVisible();
  await expect(page.getByTestId("chip-Je ne sais plus")).toBeVisible();
  await expect(page.getByTestId("funnel-next")).toBeVisible();
  await page.getByTestId("chip-Un plat brûlé").click();
  await next(page);
  await expect(page.getByTestId("step-present")).toBeVisible();
  await chip(page, "On se taquine", "present-detail");
  await chip(page, "Le café du matin", "sentiment");
  await expect(page.getByTestId("step-sentiment")).toBeVisible();
  await chip(page, "Aimé(e)", "prenom-destinataire");
  await expect(page.getByText("Votre prénom")).toBeVisible();
  await expect(page.getByText("Le prénom de votre conjoint(e)")).toBeVisible();
  await page.getByTestId("input-buyer-name").fill("Paul");
  await page.getByTestId("input-recipient-name").fill("Léa");
  await next(page);
  await expect(page.getByTestId("step-photo")).toBeVisible();
  await expect(page.getByTestId("photo-example").locator("img").first()).toHaveAttribute("src", /example-lea-photo/);
  await expect(page.getByTestId("photo-slot-name-recipient")).toHaveText("Léa");
  await expect(page.getByTestId("photo-slot-name-buyer")).toHaveText("Paul");

  await page.getByTestId("consent-photo").check();
  await page.getByTestId("input-photo").setInputFiles({
    name: "couple.png",
    mimeType: "image/png",
    buffer: PNG,
  });
  await expect(page.getByTestId("photo-stored")).toBeVisible();
  await page.getByTestId("choose-photo").click();
  await page.getByTestId("input-photo").setInputFiles({
    name: "visage.png",
    mimeType: "image/png",
    buffer: PNG,
  });
  await expect(page.getByTestId("photo-stored")).toBeVisible();
  await expect(page.getByTestId("photo-preview-recipient")).toBeVisible();
  await expect(page.getByTestId("photo-change-0")).toBeVisible();
  await expect(page.getByTestId("photo-remove-0")).toBeVisible();
  await page.screenshot({ path: path.join(shotDir, `${tag}-photo.png`) });
  await page.getByTestId("photo-continue").click();
  await expect(page.getByTestId("step-photo-qui")).toBeVisible();
  await page.getByTestId("who-assign-recipient-0").click();
  await page.getByTestId("who-assign-buyer-1").click();
  await next(page);
  await maybeAppearance(page, "apparence-1", "autres");
  if (await page.getByTestId("step-autres").isVisible().catch(() => false)) {
    await next(page);
  }
  await expect(page.getByTestId("step-ambiance")).toBeVisible();
  await chip(page, "Tendre", "essentiel");
  await page.getByTestId("chip-Surprise").click();
  await next(page);
  await expect(page.getByTestId("step-portraits")).toBeVisible({ timeout: 12_000 });
  await next(page);
  await expect(page.getByTestId("step-email")).toBeVisible();
  await page.getByTestId("input-email").fill("paul@instatech.fr");
  await expect(page.getByTestId("input-email-confirm")).toHaveValue("paul@instatech.fr");
  await page.getByTestId("consent-preview-email").check();
  await next(page);

  await expect(page.getByTestId("page-apercu")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("poster-image")).toBeVisible();
  await expect(page.getByTestId("poster-watermark")).toHaveText("Aperçu");
  await expect(page.getByTestId("poster-image")).toHaveAttribute("src", /\/api\/photos/);
  await page.screenshot({ path: path.join(shotDir, `${tag}-apercu.png`), fullPage: true });
  await page.getByTestId("cta-primary").click();

  await page.getByTestId("consent-immediate").check();
  await page.getByTestId("consent-waive").check();
  await expect(page.getByTestId("extra-song")).toHaveCount(0);
  await expect(page.getByTestId("extra-book")).toHaveCount(0);
  await expect(page.getByTestId("duration-pack")).toHaveCount(0);
  await expect(page.getByText("Le conte complet")).toHaveCount(0);
  await page.screenshot({ path: path.join(shotDir, `${tag}-offre.png`), fullPage: true });
  await page.getByTestId("pay-button").click();
  await expect(page.getByTestId("page-merci")).toBeVisible({ timeout: 20_000 });
  await page.screenshot({ path: path.join(shotDir, `${tag}-merci.png`) });
}

test("funnel mobile : landing → questionnaire → photo → aperçu → offre → merci", async ({ page }, info) => {
  const shotDir = path.join("test-results", "screenshots");
  await runCoreFunnel(page, shotDir, info.project.name);
});

test("admin protégé puis liste", async ({ page }) => {
  await page.goto("/admin");
  await dismissCookies(page);
  await expect(page.getByText("Accès réservé")).toBeVisible();
  await page.getByTestId("admin-password").fill("test-admin");
  await page.getByRole("button", { name: "Entrer" }).click();
  await expect(page.getByRole("heading", { name: "Commandes" })).toBeVisible();
  await expect(page.getByTestId("sales-campaign")).toBeVisible();
  await expect(page.getByTestId("sales-asid")).toBeVisible();
  await expect(page.getByTestId("sales-adid")).toBeVisible();
});
