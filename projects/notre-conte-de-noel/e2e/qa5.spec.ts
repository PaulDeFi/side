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
  await expect(page.getByTestId("film-promise-funnel")).toContainText("Vous recevez votre film sous 24 h");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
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
  await expect(page.getByTestId("photo-privacy-pills")).toBeVisible();
  await expect(page.getByTestId("photo-example").locator("img").first()).toHaveAttribute("src", /example-lea-photo/);
  await expect(page.getByTestId("photo-example").locator("img").nth(1)).toHaveAttribute("src", /example-lea-3d/);
  await expect(page.getByTestId("choose-photo")).toBeVisible();
  await expect(page.getByTestId("photo-quality-hint")).toBeVisible();
  await expect(page.getByTestId("photo-quality-hint")).toContainText("Pour des personnages qui vous ressemblent vraiment");
  await expect(page.getByTestId("skip-photo")).toHaveClass(/underline/);
  await expect(page.getByTestId("photo-tips")).toBeVisible();
  await expect(page.getByTestId("photo-slots")).toBeVisible();
  await page.getByTestId("skip-photo").click();
  await expect(page.getByTestId("step-apparence-1").or(page.getByTestId("step-autres"))).toBeVisible();
  const afterPhoto = await page.getByTestId("step-progress").innerText();
  const totalAfter = Number(afterPhoto.match(/sur (\d+)/)?.[1] ?? 0);
  expect(totalAfter).toBe(totalPhoto);
  const nPhoto = Number(atPhoto.match(/Étape (\d+)/)?.[1] ?? 0);
  const nAfter = Number(afterPhoto.match(/Étape (\d+)/)?.[1] ?? 0);
  expect(nAfter).toBe(nPhoto + 1);

  await page.goto("/questions/rire-detail");
  await expect(page.getByRole("heading", { name: /Qui était là/ })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByTestId("chips-rire-detail")).toBeVisible();
  await expect(page.getByTestId("chips-rire-what")).toHaveCount(0);
  await expect(page.getByTestId("chip-Les enfants")).toHaveCount(0);
  await expect(page.getByTestId("chip-Les grands-parents")).toHaveCount(0);
  await expect(page.getByTestId("chip-Toute la famille")).toHaveCount(0);
  await expect(page.getByTestId("chip-Je ne sais plus")).toHaveCount(0);
  await expect(page.getByTestId("chip-Autre")).toHaveCount(0);
  await expect(page.locator("textarea")).toHaveCount(0);
  await expect(page.getByTestId("funnel-next")).toBeVisible();
  await page.getByTestId("chip-Nous deux").click();
  await page.getByTestId("funnel-next").click();
  await expect(page.getByTestId("step-rire-what")).toBeVisible();
  await expect(page.getByRole("heading", { name: /Que s.est-il passé/ })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByTestId("chips-rire-what")).toBeVisible();
  await expect(page.getByTestId("funnel-next")).toBeVisible();
  await expect(page.getByTestId("chip-Autre")).toBeVisible();
  await page.getByTestId("chip-Autre").click();
  await expect(page.getByTestId("input-rire-what")).toBeVisible();
  await page.getByTestId("input-rire-what").fill("Le voisin trop pressé");
  await page.getByTestId("funnel-next").click();
  await expect(page.getByTestId("step-present")).toBeVisible();
  await page.getByTestId("funnel-back").click();
  await expect(page.getByTestId("input-rire-what")).toHaveValue("Le voisin trop pressé");

  await page.goto("/questions/essentiel");
  await expect(page.getByTestId("step-essentiel")).toBeVisible();
  await page.getByTestId("chip-Surprise").click();
  await page.getByTestId("funnel-next").click();
  await expect(page.getByTestId("step-portraits")).toBeVisible();
  await expect(page.getByTestId("step-chanson")).toHaveCount(0);

  await page.goto("/questions/email");
  await expect(page.getByRole("heading", { level: 1, name: "Votre e-mail" })).toBeVisible();
  await expect(page.getByTestId("input-email")).toBeVisible();
  await expect(page.getByTestId("input-email-confirm")).toHaveAttribute("type", "hidden");
  const mailBox = await page.getByTestId("consent-preview-email").evaluate((el) => el.getBoundingClientRect());
  expect(mailBox.height).toBeGreaterThanOrEqual(44);
  expect(mailBox.width).toBeGreaterThanOrEqual(44);
  await page.getByTestId("input-email").fill("paul@instatech.fr");
  await page.getByTestId("consent-preview-email").check();
  await page.getByTestId("input-email").press("Enter");
  await expect(page.getByTestId("preview-loading").or(page.getByTestId("page-apercu"))).toBeVisible();
});

test("apparence : chips texte, aucune image 404", async ({ page }) => {
  const missing: string[] = [];
  page.on("response", (res) => {
    if (/\/funnel\/apparence/.test(res.url()) && res.status() === 404) missing.push(res.url());
  });
  await seedDraft(page);
  await page.goto("/questions/apparence-1");
  await dismissCookies(page);
  await expect(page.getByTestId("chip-Bruns")).toBeVisible();
  await expect(page.getByTestId("chip-Bruns")).toHaveAttribute("data-chip", "text");
  await expect(page.getByTestId("chip-img-bruns")).toHaveCount(0);
  expect(missing).toEqual([]);
});

test("qui est qui : Continuer sans attribution ne saute pas les traits", async ({ page }) => {
  const face = { id: "f1", src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=" };
  await seedDraft(page, {
    hasPhoto: true,
    photoConsent: true,
    photoFaces: [face, { ...face, id: "f2" }],
    photoAssign: {},
  });
  await page.goto("/questions/photo-qui");
  await dismissCookies(page);
  await expect(page.getByTestId("step-photo-qui")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByTestId("who-assign-buyer-0")).toContainText("Vous");
  await expect(page.getByTestId("who-assign-recipient-0")).toContainText("conjoint");
  await page.getByTestId("funnel-next").click();
  await expect(page.getByTestId("photo-qui-confirm")).toHaveText(
    "Continuer sans photo ? Vous décrirez les traits à la place.",
  );
  await expect(page.getByTestId("step-photo-qui")).toBeVisible();
  await page.getByTestId("funnel-next").click();
  await expect(page.getByTestId("step-apparence-1")).toBeVisible();
});

test("qui est qui : un seul visage, continuer sans photo mène aux traits", async ({ page }) => {
  await seedDraft(page, {
    hasPhoto: true,
    photoConsent: true,
    photoFaces: [{ id: "f1", src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=" }],
    photoAssign: {},
  });
  await page.goto("/questions/photo-qui");
  await dismissCookies(page);
  await expect(page.getByTestId("photo-who-too-few")).toBeVisible();
  await expect(page.getByTestId("who-assign-buyer-0")).toHaveCount(0);
  await page.getByTestId("photo-who-skip").click();
  await expect(page.getByTestId("step-apparence-1")).toBeVisible();
});

test("qui est qui : une personne sans visage bloque", async ({ page }) => {
  await seedDraft(page, {
    hasPhoto: true,
    photoConsent: true,
    recipientFirstName: "Léa",
    buyerFirstName: "Paul",
    photoFaces: [
      { id: "f1", src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=" },
      { id: "f2", src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=" },
    ],
    photoAssign: { recipient: "f1" },
  });
  await page.goto("/questions/photo-qui");
  await dismissCookies(page);
  await page.getByTestId("funnel-next").click();
  await expect(page.getByTestId("photo-error")).toContainText("Paul");
  await expect(page.getByTestId("step-photo-qui")).toBeVisible();
});

test("qui est qui : une photo de couple, deux visages", async ({ page }) => {
  await seedDraft(page, {
    hasPhoto: true,
    photoConsent: true,
    recipientFirstName: "Léa",
    buyerFirstName: "Paul",
    photoFaces: [
      { id: "f1", src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=" },
      { id: "f2", src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=" },
    ],
    photoAssign: {},
  });
  await page.goto("/questions/photo-qui");
  await dismissCookies(page);
  await expect(page.getByTestId("who-face-0")).toBeVisible();
  await expect(page.getByTestId("who-face-1")).toBeVisible();
  await page.getByTestId("who-assign-recipient-0").click();
  await page.getByTestId("who-assign-buyer-1").click();
  await page.getByTestId("funnel-next").click();
  await expect(page.getByTestId("step-photo-qui")).toHaveCount(0);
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

test("portraits desktop : retour et continuer au-dessus du pli", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.route("**/api/portraits", async (route) => {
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
  await dismissCookies(page);
  await expect(page.getByTestId("funnel-logo")).toBeInViewport();
  await expect(page.getByTestId("funnel-back")).toBeInViewport();
  await expect(page.getByTestId("funnel-next")).toBeInViewport();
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
  await expect(page.getByTestId("film-promise-checkout")).toContainText("Vous recevez votre film sous 24 h");
  await expect(page.getByTestId("film-promise-checkout")).toContainText("Une retouche incluse");
  await expect(page.getByTestId("offer-guarantee")).toHaveText("Aperçu gratuit · Satisfait ou on refait le film");
  await expect(page.getByTestId("payment-marks")).toBeVisible();
  await expect(page.getByTestId("payment-marks")).toHaveAttribute("aria-label", /Visa/);
  const logoH = await page.getByTestId("payment-marks").locator("svg").first().evaluate((el) => el.getBoundingClientRect().height);
  expect(logoH).toBeGreaterThanOrEqual(40);
  await expect(page.getByTestId("offer-payment-note")).toBeVisible();
  const noteSize = await page.getByTestId("offer-payment-note").evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(noteSize).toBeGreaterThanOrEqual(16);
  await expect(page.getByTestId("offer-calendar")).toHaveCount(1);
  await expect(page.getByText("Commandez avant le 21 décembre, 23 h 59")).toHaveCount(1);
  const nativeRadios = page.locator('input[type="radio"]:not(.sr-only)');
  await expect(nativeRadios).toHaveCount(0);
  await page.getByTestId("duration-180").evaluate((el) => (el as HTMLInputElement).click());
  await expect(page.getByTestId("duration-180")).toBeChecked();
  await expect(page.getByTestId("duration-90")).toBeVisible();
  await expect(page.getByTestId("duration-120")).toBeVisible();
  await expect(page.getByTestId("duration-pack")).toHaveCount(0);
  await expect(page.getByText("Le conte complet")).toHaveCount(0);
});

test("ami et autre : tuiles couple et Surprise en chips texte", async ({ page }) => {
  for (const recipient of ["meilleure-amie", "autre"] as const) {
    await seedDraft(page, { recipient, originStory: "Un regard", presentStyle: "On se taquine" });
    await page.goto("/questions/histoire-detail");
    await dismissCookies(page);
    await expect(page.getByTestId("step-histoire-detail")).toBeVisible();
    for (const label of ["Son rire", "Son regard", "Un imprévu"]) {
      await expect(page.getByTestId(`chip-${label}`)).toHaveAttribute("data-chip", "text");
    }
    await expect(page.getByTestId("chip-img-son-rire")).toHaveCount(0);
    await expect(page.getByTestId("chip-img-son-regard")).toHaveCount(0);
    await expect(page.getByTestId("chip-img-imprevu")).toHaveCount(0);

    await page.goto("/questions/present-detail");
    await expect(page.getByTestId("chip-Soirées jeux")).toHaveAttribute("data-chip", "text");
    await expect(page.getByTestId("chip-img-soirees-jeux")).toHaveCount(0);

    await page.goto("/questions/essentiel");
    await expect(page.getByTestId("chip-Surprise")).toHaveAttribute("data-chip", "text");
    await expect(page.getByTestId("chip-img-surprise")).toHaveCount(0);
    await expect(page.locator('[data-testid^="chip-img-"][src*="couple-"]')).toHaveCount(0);

    await page.goto("/questions/lieu");
    await expect(page.locator('[data-testid^="chip-img-"][src*="couple-"]')).toHaveCount(0);
  }

  await seedDraft(page, { recipient: "autre" });
  await page.goto("/questions/autres");
  await dismissCookies(page);
  await expect(page.getByTestId("chip-Personne d'autre")).toHaveAttribute("data-chip", "text");
  await expect(page.getByTestId("chip-img-personne-dautre")).toHaveCount(0);
});

function coupleEmailDraft(extra: Record<string, unknown> = {}) {
  return {
    ...EMPTY_DRAFT,
    extras: { ...EMPTY_DRAFT.extras },
    portraits: {},
    recipient: "mari" as const,
    recipientFirstName: "Léa",
    buyerFirstName: "Paul",
    place: "Au travail",
    originStory: "Un regard",
    ...extra,
  };
}

async function openEmail(page: Page, extra: Record<string, unknown> = {}) {
  await page.goto("/questions/email");
  await dismissCookies(page);
  await page.evaluate(
    ({ key, draft }) => {
      window.localStorage.setItem(key, JSON.stringify(draft));
    },
    { key: DRAFT_STORAGE_KEY, draft: coupleEmailDraft(extra) },
  );
  await page.reload();
  await dismissCookies(page);
  await expect(page.getByTestId("input-email")).toBeVisible();
  await expect(page.getByTestId("step-email")).toBeVisible();
}

test("e-mail : N sur N une fois photo-qui résolu, total inchangé sans photo", async ({ page }) => {
  await openEmail(page);
  const noPhoto = await page.getByTestId("step-progress").innerText();
  const noPhotoTotal = Number(noPhoto.match(/sur (\d+)/)?.[1] ?? 0);
  const noPhotoCurrent = Number(noPhoto.match(/Étape (\d+)/)?.[1] ?? 0);
  expect(noPhotoCurrent).toBe(noPhotoTotal);

  await openEmail(page, {
    hasPhoto: true,
    photoConsent: true,
    photoFaces: [
      { id: "f1", src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=" },
      { id: "f2", src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=" },
    ],
    photoAssign: { recipient: "f1", buyer: "f2" },
  });
  const withPhoto = await page.getByTestId("step-progress").innerText();
  const withPhotoTotal = Number(withPhoto.match(/sur (\d+)/)?.[1] ?? 0);
  const withPhotoCurrent = Number(withPhoto.match(/Étape (\d+)/)?.[1] ?? 0);
  expect(withPhotoTotal).toBe(noPhotoTotal - 1);
  expect(withPhotoCurrent).toBe(withPhotoTotal);
});

test("lieu : Autre n'est pas présélectionné depuis un brouillon vide", async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.clear();
  });
  await page.goto("/creer");
  await dismissCookies(page);
  await page.getByTestId("chip-Mon mari").click();
  await expect(page.getByTestId("step-occasion")).toBeVisible();
  await page.getByTestId("chip-Noël").click();
  await expect(page.getByTestId("step-duree")).toBeVisible();
  await page.getByTestId("chip-1 à 5 ans").click();
  await expect(page.getByTestId("step-lieu")).toBeVisible();
  const autre = page.getByTestId("chip-Autre");
  await expect(autre).toBeVisible();
  await expect(autre).not.toHaveClass(/border-2/);
  await expect(autre).not.toHaveClass(/bg-primary(?:\s|$)/);
  await expect(page.getByTestId("input-custom")).toHaveCount(0);
});

test("univers Étoiles : pas de --destinataire hors flux enfant", async ({ page }) => {
  const banned: string[] = [];
  page.on("request", (req) => {
    if (/\/funnel\/univers\/etoiles--/.test(req.url())) banned.push(req.url());
  });
  await seedDraft(page, { recipient: "mari" });
  await page.goto("/questions/univers");
  await dismissCookies(page);
  expect(banned).toEqual([]);

  await seedDraft(page, { recipient: "enfants" });
  await page.goto("/questions/univers");
  await expect(page.getByTestId("chip-Étoiles")).toBeVisible();
  await expect(page.getByTestId("chip-img-etoiles")).toHaveAttribute("src", /enfant-etoiles/);
  expect(banned).toEqual([]);
});

test("médiateur : plus de [À COMPLÉTER] sur /cgv et /retractation", async ({ page }) => {
  await page.goto("/cgv");
  await expect(page.getByText("[À COMPLÉTER")).toHaveCount(0);
  await expect(page.getByText(/en cours de désignation/)).toBeVisible();
  await page.goto("/retractation");
  await expect(page.getByText("[À COMPLÉTER")).toHaveCount(0);
  await expect(page.getByText(/en cours de désignation/)).toBeVisible();
});
