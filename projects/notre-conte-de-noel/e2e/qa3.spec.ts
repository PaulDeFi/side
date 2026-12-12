import { expect, test, type Page } from "@playwright/test";
import { EMPTY_DRAFT } from "../lib/funnel.ts";
import { signGiftAccess } from "../lib/film-access.ts";

process.env.FILM_TOKEN_SECRET = process.env.FILM_TOKEN_SECRET || "test-film-token-secret";

const SQL_LEAK = /uuid|postgres|syntax|22P02|SQLSTATE|relation |column /i;

async function dismissCookies(page: Page) {
  try {
    await page.getByTestId("cookies-reject").click({ timeout: 8_000 });
  } catch {
    // déjà choisi
  }
}

const MISSING_PAGES = [
  "/merci?id=pas-un-uuid",
  "/apercu?id=pas-un-uuid",
  "/offre?id=pas-un-uuid",
  "/offrir/surprise?id=pas-un-uuid",
  "/carte-cadeau?id=pas-un-uuid",
  "/film/pas-un-uuid",
  "/commande/pas-un-uuid/scenario",
];

test("NEW-01 : un id hors UUID affiche Commande introuvable, pas une 500", async ({ page }) => {
  for (const path of MISSING_PAGES) {
    const res = await page.goto(path);
    expect(res?.status() ?? 0, path).not.toBe(500);
    expect(res?.status() ?? 0, path).toBeLessThan(500);
    await expect(page.getByRole("heading", { name: "Commande introuvable" }), path).toBeVisible();
    await expect(page.getByRole("link", { name: /accueil/i }), path).toBeVisible();
    await expect(page.getByRole("link", { name: /^Aide$/ }), path).toBeVisible();
  }
});

test("NEW-01 : /api refuse un id invalide sans fuite SQL", async ({ request }) => {
  const checkout = await request.post("/api/checkout", {
    data: { orderId: "pas-un-uuid", immediate: true, waive: true },
  });
  expect(checkout.status()).toBe(400);
  const checkoutBody = (await checkout.json()) as { error?: string };
  expect(checkoutBody.error).toBe("Commande introuvable.");
  expect(JSON.stringify(checkoutBody)).not.toMatch(SQL_LEAK);

  const pipeline = await request.get("/api/pipeline?file=pas-un-uuid&customer=abc");
  expect([400, 401, 404]).toContain(pipeline.status());
  const pipelineBody = (await pipeline.json()) as { error?: string };
  expect(pipelineBody.error || "").toBeTruthy();
  expect(JSON.stringify(pipelineBody)).not.toMatch(SQL_LEAK);

  const approve = await request.post("/api/admin/approve", {
    data: { orderId: "pas-un-uuid", kind: "scenario-customer", token: "x" },
  });
  expect([400, 404]).toContain(approve.status());
  const approveBody = (await approve.json()) as { error?: string };
  expect(JSON.stringify(approveBody)).not.toMatch(SQL_LEAK);

  const missingUuid = "00000000-0000-4000-8000-000000000000";
  const checkoutMissing = await request.post("/api/checkout", {
    data: { orderId: missingUuid, immediate: true, waive: true },
  });
  expect(checkoutMissing.status()).toBe(404);
  const missingBody = (await checkoutMissing.json()) as { error?: string };
  expect(missingBody.error).toBe("Commande introuvable.");
  expect(JSON.stringify(missingBody)).not.toMatch(SQL_LEAK);
});

test("SEC-01 : /offrir/surprise exige le jeton destinataire, pas le customerToken", async ({ page, request }) => {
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

  const naked = await page.goto(`/offrir/surprise?id=${id}`);
  expect(naked?.status() ?? 0).toBe(404);
  await expect(page.getByTestId("order-missing")).toBeVisible();
  await expect(page.getByTestId("page-surprise")).toHaveCount(0);

  const buyer = await page.goto(`/offrir/surprise?id=${id}&token=${id}`);
  expect(buyer?.status() ?? 0).toBe(404);
  await expect(page.getByTestId("page-surprise")).toHaveCount(0);

  const gift = signGiftAccess(id);
  const ok = await page.goto(`/offrir/surprise?t=${encodeURIComponent(gift)}`);
  expect(ok?.status() ?? 0).toBe(200);
  await expect(page.getByTestId("page-surprise")).toBeVisible();
  const html = await page.content();
  expect(html).not.toContain("customerToken");
  const watch = page.getByTestId("surprise-watch");
  if ((await watch.count()) > 0) {
    const href = await watch.getAttribute("href");
    expect(href || "").toContain("t=");
    expect(href || "").not.toContain("token=");
  }
});

test("P2 : cibles 44 px footer couple/enfant, e-mail d'aide, case bon cadeau", async ({ page }) => {
  await page.goto("/");
  await dismissCookies(page);

  const couple = page.locator("footer").getByRole("link", { name: "un couple" });
  if ((await couple.count()) > 0) {
    await couple.scrollIntoViewIfNeeded();
    expect((await couple.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
  }

  const enfant = page.locator("footer").getByRole("link", { name: "un enfant" });
  if ((await enfant.count()) > 0) {
    await enfant.scrollIntoViewIfNeeded();
    expect((await enfant.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
  }

  const cgv = page.locator("footer").getByRole("link", { name: "CGV" });
  await cgv.scrollIntoViewIfNeeded();
  expect((await cgv.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);

  const cookies = page.locator("footer").getByRole("link", { name: "Cookies" });
  await cookies.scrollIntoViewIfNeeded();
  expect((await cookies.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);

  await page.goto("/aide");
  const mail = page.getByRole("main").getByRole("link", { name: "paul@instatech.fr" });
  await mail.scrollIntoViewIfNeeded();
  expect((await mail.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);

  await page.goto("/bon-cadeau");
  const box = page.getByTestId("consent-immediate");
  await box.scrollIntoViewIfNeeded();
  const hit = await box.boundingBox();
  expect(hit?.height ?? 0).toBeGreaterThanOrEqual(44);
  expect(hit?.width ?? 0).toBeGreaterThanOrEqual(44);
});
