import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { DRAFT_STORAGE_KEY, EMPTY_DRAFT } from "../lib/funnel.ts";

const THREE_FACES = path.join(process.cwd(), "e2e/fixtures/three-faces.jpg");

async function dismissCookies(page: Page) {
  try {
    await page.getByTestId("cookies-reject").click({ timeout: 8_000 });
  } catch {
    // déjà choisi
  }
}

test("une photo de groupe à 3 visages en détecte 3", async ({ page, browserName }) => {
  test.fixme(
    browserName === "firefox" && Boolean(process.env.CI),
    "headless Firefox CI without WebGL2 — MediaPipe WASM still creates a GPU context even with baseOptions.delegate=CPU. WebKit/Chromium are the ship target. See docs/firefox-faces-ci.md.",
  );
  const cdn: string[] = [];
  const wasm: string[] = [];
  const faceLogs: string[] = [];
  page.on("request", (req) => {
    if (req.url().includes("jsdelivr")) cdn.push(req.url());
    if (req.url().includes("/mediapipe/wasm/")) wasm.push(req.url());
  });
  page.on("console", (msg) => {
    const text = msg.text();
    if (text.includes("[faces]")) faceLogs.push(text);
  });
  await page.addInitScript(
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
      },
    },
  );
  await page.goto("/questions/photo");
  await dismissCookies(page);
  await page.getByTestId("consent-photo").check();
  await page.getByTestId("input-photo").setInputFiles(THREE_FACES);
  await expect(page.getByTestId("photo-face-0")).toBeVisible({ timeout: 90_000 });
  await expect(page.getByTestId("photo-face-1")).toBeVisible();
  await expect(page.getByTestId("photo-face-2")).toBeVisible();
  await expect(page.getByTestId("photo-face-3")).toHaveCount(0);
  await expect(page.getByTestId("photo-face-warning-0")).toHaveCount(0);
  expect(cdn).toEqual([]);
  expect(wasm.some((url) => url.includes("vision_wasm"))).toBeTruthy();
  expect(faceLogs.some((line) => line.includes('delegate":"CPU"') || line.includes("delegate=CPU"))).toBeTruthy();
  const counts = faceLogs.filter((line) => /detections=\d+/.test(line));
  expect(counts.length).toBeGreaterThan(0);
  console.log("[faces-e2e]", browserName, faceLogs.join(" | "));
});
