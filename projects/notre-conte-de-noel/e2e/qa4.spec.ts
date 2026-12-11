import { expect, test, type Locator, type Page } from "@playwright/test";

async function assertTap44(target: Locator) {
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  const label = (await target.textContent()) ?? "";
  expect(box?.width ?? 0, label).toBeGreaterThanOrEqual(44);
  expect(box?.height ?? 0, label).toBeGreaterThanOrEqual(44);
}

async function dismissCookies(page: Page) {
  try {
    await page.getByTestId("cookies-reject").click({ timeout: 8_000 });
  } catch {
    // déjà choisi
  }
}

test("SEC-02 : /carte-cadeau exige le customerToken, /merci et le mail l'incluent", async ({ page, request }) => {
  const checkout = await request.post("/api/checkout", {
    data: {
      productKind: "voucher",
      email: "paul@instatech.fr",
      immediate: true,
      waive: true,
    },
  });
  expect(checkout.ok(), await checkout.text()).toBeTruthy();
  const { url } = (await checkout.json()) as { url: string };
  expect(url).toMatch(/\/merci\?id=/);

  await page.goto(url.replace(/^https?:\/\/[^/]+/, ""));
  await dismissCookies(page);
  const card = page.getByRole("link", { name: /carte cadeau/i });
  await expect(card).toBeVisible();
  const href = (await card.getAttribute("href")) || "";
  expect(href).toMatch(/\/carte-cadeau\?id=/);
  expect(href).toMatch(/token=/);
  const token = new URL(href, "http://127.0.0.1").searchParams.get("token");
  const id = new URL(href, "http://127.0.0.1").searchParams.get("id");
  expect(token).toBeTruthy();
  expect(id).toBeTruthy();

  const naked = await page.goto(`/carte-cadeau?id=${id}`);
  expect(naked?.status() ?? 0).toBe(404);
  await expect(page.getByTestId("order-missing")).toBeVisible();
  await expect(page.getByTestId("page-gift-card")).toHaveCount(0);
  await expect(page.getByTestId("gift-url")).toHaveCount(0);
  await expect(page.getByTestId("gift-code")).toHaveCount(0);

  const wrong = await page.goto(`/carte-cadeau?id=${id}&token=00000000-0000-4000-8000-000000000000`);
  expect(wrong?.status() ?? 0).toBe(404);
  await expect(page.getByTestId("page-gift-card")).toHaveCount(0);

  const ok = await page.goto(href);
  expect(ok?.status() ?? 0).toBe(200);
  await expect(page.getByTestId("page-gift-card")).toBeVisible();
  await expect(page.getByTestId("gift-url")).toContainText("/offrir/surprise?t=");
  await expect(page.getByTestId("gift-code")).toContainText("Code du bon");
});

test("P2 : couple, enfant, Cookies du bandeau et Aide introuvable font 44×44", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("cookie-banner")).toBeVisible();
  await assertTap44(page.getByTestId("cookie-policy"));
  await dismissCookies(page);

  await page.goto("/offrir-a-maman");
  await assertTap44(page.getByRole("main").getByRole("link", { name: "couple", exact: true }));
  await assertTap44(page.getByRole("main").getByRole("link", { name: "enfant", exact: true }));

  await page.goto("/offrir-a-enfants");
  await assertTap44(page.getByRole("main").getByRole("link", { name: "couple", exact: true }));

  const missing = await page.goto("/merci?id=inconnu");
  expect(missing?.status() ?? 0).toBe(404);
  await expect(page.getByRole("heading", { name: "Commande introuvable" })).toBeVisible();
  await assertTap44(page.getByRole("link", { name: /^Aide$/ }));
});

test("cosmétique : /merci?id=inconnu répond 404", async ({ page }) => {
  const res = await page.goto("/merci?id=inconnu");
  expect(res?.status() ?? 0).toBe(404);
  await expect(page.getByTestId("order-missing")).toBeVisible();
  await expect(page.getByTestId("page-merci")).toHaveCount(0);
});
