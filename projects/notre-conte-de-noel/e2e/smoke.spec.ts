import { expect, test } from "@playwright/test";

test("smoke prod : accueil, questionnaire, CGV — pas de paiement", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Notre Conte de Noël").first()).toBeVisible();
  await expect(page.getByText(/21 décembre/).first()).toBeVisible();
  await expect(page.getByText("Nous avons généré cet extrait de démonstration par IA").first()).toBeVisible();
  await expect(page.getByTestId("hero-video")).toBeVisible();

  const reject = page.getByTestId("cookies-reject");
  if (await reject.isVisible().catch(() => false)) {
    await reject.click();
  }

  await page.getByTestId("cta-primary").first().click();
  await expect(page.getByTestId("step-destinataire")).toBeVisible();

  await page.goto("/cgv");
  await expect(page.getByText(/24 h/).first()).toBeVisible();
  await expect(page.getByText(/23 h 59/).first()).toBeVisible();
  await expect(page.getByText(/22 décembre/).first()).toBeVisible();
  await expect(page.getByText(/24 décembre à 12 h/).first()).toBeVisible();
  await expect(page.getByText(/Satisfait ou refait/).first()).toBeVisible();
  await expect(page.getByText(/30 jours après la livraison/).first()).toBeVisible();
});
