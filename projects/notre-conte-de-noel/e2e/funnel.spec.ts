import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

async function dismissCookies(page: Page) {
  const reject = page.getByTestId("cookies-reject");
  if (await reject.isVisible({ timeout: 3000 }).catch(() => false)) {
    await reject.click();
  }
}

async function chip(page: Page, label: string) {
  await page.getByTestId(`chip-${label}`).click();
}

async function next(page: Page) {
  await page.getByTestId("funnel-next").click();
}

async function fillArea(page: Page, testId: string, value: string) {
  await page.getByTestId(testId).fill(value);
  await next(page);
}

async function runCoreFunnel(page: Page, shotDir: string, tag: string) {
  mkdirSync(shotDir, { recursive: true });
  await page.goto("/");
  await dismissCookies(page);
  await page.screenshot({ path: path.join(shotDir, `${tag}-home.png`), fullPage: true });
  await page.getByTestId("cta-primary").first().click();
  await expect(page.getByTestId("step-destinataire")).toBeVisible();

  await chip(page, "Mon / ma partenaire");
  await chip(page, "Noël");
  await chip(page, "1 à 5 ans");
  await chip(page, "Au travail");
  await fillArea(page, "input-lieu-detail", "Open space trop chaud");
  await chip(page, "Un regard");
  await fillArea(page, "input-histoire-detail", "Un café trop long");
  await chip(page, "Un cadeau raté");
  await fillArea(page, "input-rire-detail", "Un pull deux tailles au-dessus");
  await chip(page, "On se taquine");
  await fillArea(page, "input-present-detail", "Le café du dimanche");
  await chip(page, "Aimé(e)");

  await expect(page.getByTestId("step-photo")).toBeVisible();
  await page.getByTestId("input-photo").setInputFiles({ name: "portrait.png", mimeType: "image/png", buffer: PNG });
  await page.getByTestId("consent-photo").check();
  await page.screenshot({ path: path.join(shotDir, `${tag}-photo.png`) });
  await next(page);

  await page.getByTestId("input-recipient-name").fill("Léa");
  await next(page);
  await page.getByTestId("input-buyer-name").fill("Paul");
  await next(page);
  await next(page);
  await chip(page, "Tendre");
  await chip(page, "Surprise");
  await page.getByTestId("upsell-song-no").click();
  await page.getByTestId("skip-figures").click({ timeout: 10_000 }).catch(() => undefined);
  await expect(page.getByTestId("step-livre")).toBeVisible({ timeout: 10_000 });
  await page.getByTestId("upsell-book-no").click();
  await page.getByTestId("input-email").fill("paul@instatech.fr");
  await page.getByTestId("consent-preview-email").check();
  await next(page);

  await expect(page.getByTestId("page-apercu")).toBeVisible({ timeout: 20_000 });
  await page.screenshot({ path: path.join(shotDir, `${tag}-apercu.png`), fullPage: true });
  await page.getByTestId("cta-primary").click();

  await page.getByTestId("consent-immediate").check();
  await page.getByTestId("consent-waive").check();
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
});
