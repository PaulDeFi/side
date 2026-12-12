import { expect, test, type Page } from "@playwright/test";

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

async function dismissCookies(page: Page) {
  try {
    await page.getByTestId("cookies-reject").click({ timeout: 8_000 });
  } catch {
    // déjà choisi
  }
}

const RECIPIENTS: { label: string; coupleOccasions: boolean; unique: string }[] = [
  { label: "Mon mari", coupleOccasions: true, unique: "Depuis combien de temps ?" },
  { label: "Ma femme", coupleOccasions: true, unique: "Depuis combien de temps ?" },
  { label: "Un enfant", coupleOccasions: false, unique: "Quel âge a l'enfant ?" },
  { label: "Un petit-enfant", coupleOccasions: false, unique: "Quel âge a l'enfant ?" },
  { label: "Ma meilleure amie", coupleOccasions: false, unique: "Pour quelle occasion ?" },
  { label: "Mon meilleur ami", coupleOccasions: false, unique: "Pour quelle occasion ?" },
  { label: "Mes parents", coupleOccasions: false, unique: "Depuis quand cette histoire-là ?" },
  { label: "Un couple d'amis", coupleOccasions: true, unique: "Depuis combien de temps ?" },
  { label: "Les grands-parents", coupleOccasions: false, unique: "Combien de Noëls autour de cette table ?" },
  { label: "Maman", coupleOccasions: false, unique: "Depuis quand cette histoire-là ?" },
  { label: "Papa", coupleOccasions: false, unique: "Depuis quand cette histoire-là ?" },
  { label: "Quelqu'un d'autre", coupleOccasions: true, unique: "Pour quelle occasion ?" },
];

for (const rec of RECIPIENTS) {
  test(`destinataire ${rec.label}`, async ({ page }) => {
    await page.goto("/creer");
    await dismissCookies(page);
    const chip = page.getByTestId(`chip-${rec.label}`);
    if ((await chip.count()) === 0) {
      test.skip(true, "parcours couple : destinataire masqué");
      return;
    }
    await chip.click();
    await expect(page.getByTestId("step-occasion")).toBeVisible();
    if (rec.coupleOccasions) {
      await expect(page.getByTestId("chip-Pour le dire")).toBeVisible();
    } else {
      await expect(page.getByTestId("chip-Pour le dire")).toHaveCount(0);
      await expect(page.getByTestId("chip-Nos années à deux")).toHaveCount(0);
      await expect(page.getByTestId("chip-Un mariage")).toHaveCount(0);
    }
    await page.getByTestId("chip-Noël").click();
    if (rec.unique !== "Pour quelle occasion ?") {
      await expect(page.getByText(rec.unique)).toBeVisible();
    }
  });
}

test("photo : échec visible et étape bloquée", async ({ page }) => {
  await page.goto("/creer");
  await dismissCookies(page);
  await page.getByTestId("chip-Mon mari").click();
  await page.goto("/questions/photo");
  const uploads: string[] = [];
  await page.route("**/api/upload", async (route) => {
    uploads.push(route.request().url());
    await route.fulfill({
      status: 500,
      contentType: "application/json",
      body: JSON.stringify({ error: "Envoi de la photo impossible. Réessayez." }),
    });
  });
  await page.getByTestId("choose-photo").click();
  await expect(page.getByTestId("photo-error")).toBeVisible();
  await expect(page.getByTestId("photo-error")).toHaveText(/consentement/);
  await expect(page.getByTestId("photo-stored")).toHaveCount(0);
  expect(uploads).toEqual([]);

  await page.getByTestId("consent-photo").check();
  await page.getByTestId("input-photo").setInputFiles({
    name: "portrait.png",
    mimeType: "image/png",
    buffer: PNG,
  });
  await expect(page.getByTestId("photo-stored")).toBeVisible();
  expect(uploads).toEqual([]);
  await page.getByTestId("photo-continue").click();
  await expect(page.getByTestId("step-photo-qui")).toBeVisible();
  await page.getByTestId("who-assign-recipient-0").click();
  await page.getByTestId("funnel-next").click();
  await expect(page.getByTestId("photo-error")).toBeVisible();
  await expect(page.getByTestId("photo-error")).toHaveText(/impossible/);
  await expect(page.getByTestId("step-photo-qui")).toBeVisible();
});

test("aperçu, e-mail, offre et calendrier", async ({ page }) => {
  await page.goto("/creer");
  await dismissCookies(page);
  await page.getByTestId("chip-Ma femme").click();
  await page.goto("/questions/livre");
  await expect(page.getByTestId("step-portraits")).toBeVisible();
  await page.getByTestId("funnel-next").click();
  await expect(page.getByTestId("step-email")).toBeVisible();
  await expect(page.getByTestId("consent-reminders")).not.toBeChecked();
  await page.getByTestId("input-email").fill("paul@instatech.fr");
  await expect(page.getByTestId("input-email-confirm")).toHaveValue("paul@instatech.fr");
  await page.getByTestId("consent-preview-email").check();
  const previewFailed: string[] = [];
  page.on("response", (res) => {
    if (res.url().includes("/api/preview") && res.status() >= 400) {
      previewFailed.push(String(res.status()));
    }
  });
  await page.getByTestId("funnel-next").click();
  await expect(page.getByTestId("page-apercu")).toBeVisible({ timeout: 30_000 });
  expect(previewFailed).toEqual([]);
  await page.getByTestId("cta-primary").click();
  await expect(page.getByTestId("story-preview")).toContainText("Il était une fois");
  await expect(page.getByTestId("offer-calendar")).toContainText("21 décembre");
  await expect(page.getByTestId("extra-express")).toHaveCount(0);
  await expect(page.getByTestId("extra-song")).toHaveCount(0);
  await expect(page.getByTestId("duration-pack")).toHaveCount(0);
  await expect(page.getByText("Le conte complet")).toHaveCount(0);
});

test("cadeau, bon et pages légales", async ({ page }) => {
  await page.goto("/offrir");
  await dismissCookies(page);
  await expect(page.getByTestId("page-offrir")).toBeVisible();
  await expect(page.getByText("Le conte complet")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Sur la télé" })).toBeVisible();
  await page.getByTestId("cta-voucher").click();
  await expect(page.getByTestId("page-voucher")).toBeVisible();
  await expect(page.getByText(/crée le film avant le 21 décembre/)).toBeVisible();

  await page.goto("/offrir/surprise?id=inconnu");
  await expect(page.getByTestId("page-surprise")).toHaveCount(0);

  for (const path of ["/mentions-legales", "/cgv", "/confidentialite", "/cookies", "/retractation"]) {
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
  }

  await page.goto("/mentions-legales");
  await expect(page.getByText("Paul Laulan").first()).toBeVisible();
  await expect(page.getByText("921 062 188 00013")).toBeVisible();
  await expect(page.getByText("FR53921062188")).toBeVisible();
  await expect(page.getByText(/Assujetti à la TVA/)).toBeVisible();
  await expect(page.getByText(/TVA 20 %/)).toBeVisible();
  await expect(page.locator("mark.placeholder-legal")).toHaveCount(0);

  await page.goto("/cgv");
  await expect(page.getByText("Le conte complet")).toHaveCount(0);
  await expect(page.getByText("921 062 188 00013")).toBeVisible();
  await expect(page.getByText("TVA 20 % incluse")).toBeVisible();
  await expect(page.locator("mark.placeholder-legal")).toHaveCount(0);
  await expect(page.getByText(/en cours de désignation/)).toBeVisible();

  await page.goto("/retractation");
  await expect(page.getByText("Issy-les-Moulineaux")).toBeVisible();
  await expect(page.locator("mark.placeholder-legal")).toHaveCount(0);
  await expect(page.getByText(/en cours de désignation/)).toBeVisible();
});

test("/merci sans id redirige, id inconnu répond 404", async ({ page }) => {
  await page.goto("/merci");
  await expect(page).toHaveURL(/\/$/);
  const missing = await page.goto("/merci?id=pas-un-vrai-id");
  expect(missing?.status() ?? 0).toBe(404);
  await expect(page.getByTestId("order-missing")).toBeVisible();
  await expect(page.getByTestId("page-merci")).toHaveCount(0);
  await expect(page.getByText("commande est confirmée")).toHaveCount(0);
  await expect(page.getByText("Commande introuvable")).toBeVisible();
  await expect(page.getByText("instance")).toHaveCount(0);
  await expect(page.getByText("hébergement")).toHaveCount(0);
});
