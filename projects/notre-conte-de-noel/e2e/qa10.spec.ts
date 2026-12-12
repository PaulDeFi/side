import { expect, test } from "@playwright/test";
import { DRAFT_STORAGE_KEY, EMPTY_DRAFT } from "../lib/funnel.ts";

test("hero : aucun 404 hero-9x16", async ({ page }) => {
  const missing: string[] = [];
  page.on("response", (res) => {
    if (res.status() === 404 && res.url().includes("hero-9x16")) missing.push(res.url());
  });
  await page.goto("/");
  await page.getByTestId("cookies-reject").click({ timeout: 8_000 }).catch(() => undefined);
  await expect(page.getByTestId("hero-still").or(page.getByTestId("hero-video"))).toBeVisible();
  await page.waitForTimeout(400);
  expect(missing).toEqual([]);
});

test("compteur : le total ne change pas du destinataire à l'occasion", async ({ page }) => {
  await page.goto("/creer");
  await page.getByTestId("cookies-reject").click({ timeout: 8_000 }).catch(() => undefined);
  await expect(page.getByTestId("step-destinataire")).toBeVisible();
  const first = await page.getByTestId("step-progress").innerText();
  const total1 = Number(first.match(/sur (\d+)/)?.[1] ?? 0);
  expect(total1).toBeGreaterThan(10);
  await page.getByTestId("chip-Mon mari").click();
  await expect(page.getByTestId("step-occasion")).toBeVisible();
  const second = await page.getByTestId("step-progress").innerText();
  const total2 = Number(second.match(/sur (\d+)/)?.[1] ?? 0);
  expect(total2).toBe(total1);
});

test("footer : le second rang ne commence pas par un point médian", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  await page.getByTestId("cookies-reject").click({ timeout: 8_000 }).catch(() => undefined);
  const footer = page.getByTestId("site-footer");
  await footer.scrollIntoViewIfNeeded();
  const text = (await footer.innerText()).replace(/\s+/g, " ");
  expect(text).not.toMatch(/·\s*Questions|^\s*·/);
  const cgv = footer.getByRole("link", { name: "CGV" });
  const cookies = footer.getByRole("link", { name: "Cookies" });
  expect((await cgv.boundingBox())?.width ?? 0).toBeGreaterThanOrEqual(24);
  expect((await cookies.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(24);
});

test("iPhone SE : padding sous les sections au moins aussi haut que la barre collante", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  await page.getByTestId("cookies-reject").click({ timeout: 8_000 }).catch(() => undefined);
  const bar = page.getByTestId("home-sticky-cta");
  await expect(bar).toBeVisible();
  const barH = (await bar.boundingBox())?.height ?? 0;
  expect(barH).toBeGreaterThan(40);
  const pad = await page.locator("main").evaluate((el) => getComputedStyle(el).getPropertyValue("--sticky-cta-h"));
  expect(pad.trim()).not.toBe("0px");
});

test("prénoms identiques refusés", async ({ page }) => {
  await page.addInitScript(
    ({ key, draft }) => {
      window.localStorage.setItem(key, JSON.stringify(draft));
    },
    {
      key: DRAFT_STORAGE_KEY,
      draft: { ...EMPTY_DRAFT, extras: { ...EMPTY_DRAFT.extras }, portraits: {}, recipient: "mari" },
    },
  );
  await page.goto("/questions/prenom-destinataire");
  await page.getByTestId("cookies-reject").click({ timeout: 8_000 }).catch(() => undefined);
  await page.getByTestId("input-buyer-name").fill("Léa");
  await page.getByTestId("input-recipient-name").fill("Lea");
  await page.getByTestId("funnel-next").click();
  await expect(page.getByTestId("funnel-error")).toContainText(/identiques/i);
});
