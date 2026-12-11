import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";
import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";

const url = process.argv[2] || process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:3000";
const outDir = path.join(process.cwd(), "test-results");
mkdirSync(outDir, { recursive: true });

function resolveChrome() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  try {
    const fromPlaywright = chromium.executablePath();
    if (fromPlaywright && existsSync(fromPlaywright)) return fromPlaywright;
  } catch {
    // Playwright Chromium n'est pas installé : chrome-launcher cherchera Chrome système.
  }
  return undefined;
}

const chromePath = resolveChrome();
const chrome = await chromeLauncher.launch({
  ...(chromePath ? { chromePath } : {}),
  chromeFlags: ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
});

try {
  const result = await lighthouse(url, {
    port: chrome.port,
    output: "json",
    logLevel: "error",
    formFactor: "mobile",
    screenEmulation: {
      mobile: true,
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      disabled: false,
    },
    throttlingMethod: "simulate",
    onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
  });

  if (!result?.lhr) {
    throw new Error("Lighthouse n'a renvoyé aucun rapport.");
  }

  const scores = Object.fromEntries(
    Object.entries(result.lhr.categories).map(([id, cat]) => [id, cat.score ?? 0]),
  );
  writeFileSync(path.join(outDir, "lighthouse.json"), JSON.stringify({ url, scores, lhr: result.lhr }, null, 2));
  console.log(`Lighthouse mobile ${url}`, scores);

  if ((scores.accessibility ?? 0) < 0.8) {
    throw new Error(`Accessibilité trop basse (${scores.accessibility}).`);
  }
  if ((scores.seo ?? 0) < 0.7) {
    throw new Error(`SEO trop bas (${scores.seo}).`);
  }
  if ((scores["best-practices"] ?? 0) < 0.8) {
    throw new Error(`Bonnes pratiques trop basses (${scores["best-practices"]}).`);
  }
} finally {
  await chrome.kill();
}
