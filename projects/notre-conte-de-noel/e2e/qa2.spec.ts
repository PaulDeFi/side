import { expect, test, type Page } from "@playwright/test";
import { EMPTY_DRAFT } from "../lib/funnel.ts";

async function dismissCookies(page: Page) {
  try {
    await page.getByTestId("cookies-reject").click({ timeout: 8_000 });
  } catch {
    // déjà choisi
  }
}

test("N-01 : POST /api/preview sans Turnstile n'est pas un 403", async ({ request }) => {
  const empty = await request.post("/api/preview", {
    headers: { "content-type": "application/json" },
    data: {},
  });
  expect(empty.status(), await empty.text()).not.toBe(403);
  expect(empty.status()).toBe(400);
  const body = (await empty.json()) as { error?: string };
  expect(body.error || "").not.toMatch(/anti-robot/i);

  const ok = await request.post("/api/preview", {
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
  expect(ok.ok(), `preview ${ok.status()} ${await ok.text()}`).toBeTruthy();
});

test("N-02 : les deux portraits partent (Léa et Paul)", async ({ page }) => {
  const roles: string[] = [];
  await page.route("**/api/portraits", async (route) => {
    const payload = route.request().postDataJSON() as { role?: string };
    if (payload.role) roles.push(payload.role);
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ svg: `<svg xmlns="http://www.w3.org/2000/svg"><text>${payload.role}</text></svg>` }),
    });
  });

  await page.addInitScript((draft) => {
    window.localStorage.setItem("ncdn-draft", JSON.stringify(draft));
  }, {
    ...EMPTY_DRAFT,
    recipient: "femme",
    recipientFirstName: "Léa",
    buyerFirstName: "Paul",
  });

  await page.goto("/questions/portraits");
  await dismissCookies(page);
  await expect(page.getByTestId("step-portraits")).toBeVisible();
  await expect(page.getByText("Voici Léa et Paul")).toBeVisible();
  await expect.poll(() => [...roles].sort()).toEqual(["buyer", "recipient"]);
  await expect(page.getByTestId("portrait-recipient").locator("img")).toBeVisible();
  await expect(page.getByTestId("portrait-buyer").locator("img")).toBeVisible();
});

test("N-03 : oui chanson et livre pré-cochent l'offre", async ({ page, request }) => {
  const preview = await request.post("/api/preview", {
    data: {
      draft: {
        ...EMPTY_DRAFT,
        email: "paul@instatech.fr",
        emailConfirm: "paul@instatech.fr",
        previewOptIn: true,
        recipientFirstName: "Léa",
        extras: { ...EMPTY_DRAFT.extras, song: true, book: true },
      },
    },
  });
  expect(preview.ok(), await preview.text()).toBeTruthy();
  const { id } = (await preview.json()) as { id: string };
  await page.goto(`/offre?id=${id}`);
  await dismissCookies(page);
  await expect(page.getByTestId("extra-song")).toBeChecked();
  await expect(page.getByTestId("extra-book")).toBeChecked();
  await expect(page.getByTestId("extra-letter")).not.toBeChecked();
});

test("N-04 : GET /api/pipeline?file= sans jeton est 401", async ({ request }) => {
  const res = await request.get("/api/pipeline?file=commande-publique");
  expect(res.status()).toBe(401);
  const body = (await res.json()) as { error?: string };
  expect(body.error).toBeTruthy();
});

test("P2 : désinscription GET ne mute pas, QR sans jeton client, headers, iPhone SE", async ({
  page,
  request,
}) => {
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
  expect(preview.ok(), `preview ${preview.status()} ${await preview.text()}`).toBeTruthy();
  const { id } = (await preview.json()) as { id: string };

  await page.goto(`/desinscription?token=${id}`);
  await expect(page.getByTestId("page-unsub")).toBeVisible();
  await expect(page.getByTestId("unsub-done")).toHaveCount(0);
  await expect(page.getByTestId("unsub-confirm")).toHaveCount(0);

  await page.goto(`/carte-cadeau?id=${id}`);
  await expect(page.getByTestId("gift-url")).toContainText("/offrir/surprise?t=");
  await expect(page.getByTestId("gift-url")).not.toContainText("token=");
  await expect(page.getByTestId("gift-url")).not.toContainText("code=");
  const giftUrl = await page.getByTestId("gift-url").innerText();
  expect(giftUrl).not.toContain(id);

  await page.goto(`/apercu?id=commande-absente`);
  await expect(page.getByTestId("order-missing")).toBeVisible();
  await expect(page.getByText(/n'est pas accessible depuis cet écran/)).toBeVisible();

  const home = await page.goto("/");
  const headers = home?.headers() ?? {};
  expect(headers["content-security-policy"] || "").toMatch(/challenges\.cloudflare\.com/);
  expect(headers["content-security-policy"] || "").toMatch(/js\.stripe\.com/);
  expect(headers["x-frame-options"]?.toLowerCase()).toBe("deny");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["permissions-policy"] || "").toMatch(/camera=\(\)/);
  expect(headers["strict-transport-security"] || "").toMatch(/max-age=/);

  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  await dismissCookies(page);
  await expect(page.locator("h1")).toBeInViewport();
  await expect(page.getByTestId("cta-primary").first()).toBeInViewport();
});

test("tap targets 44 px : Bon cadeau, Retour, Rétractation, CGV, Cookies", async ({ page }) => {
  await page.goto("/");
  await dismissCookies(page);
  const bon = page.getByRole("link", { name: /Bon cadeau/ }).first();
  await bon.scrollIntoViewIfNeeded();
  expect((await bon.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);

  await page.goto("/cgv");
  const cgvFooter = page.locator("footer").getByRole("link", { name: "CGV" });
  await cgvFooter.scrollIntoViewIfNeeded();
  expect((await cgvFooter.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
  const cookies = page.locator("footer").getByRole("link", { name: "Cookies" });
  await cookies.scrollIntoViewIfNeeded();
  expect((await cookies.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
  const retract = page.locator("footer").getByRole("link", { name: /Rétractation/ });
  await retract.scrollIntoViewIfNeeded();
  expect((await retract.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);

  await page.goto("/desinscription");
  const homeLink = page.getByRole("link", { name: "Retour à l'accueil" });
  await homeLink.scrollIntoViewIfNeeded();
  expect((await homeLink.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44);
});
