import type { Page } from "@playwright/test";
import { CONSENT_STORAGE_KEY } from "../lib/funnel.ts";

/**
 * Wait for the cookie banner (it mounts after hydration) then refuse it.
 * An 8 s click on a banner that is not painted yet looks like success
 * (catch) and later blocks Continuer at the bottom of the funnel until
 * the whole test timeout.
 *
 * `nextjs-portal` (dev issues badge) sits on the same bottom edge and
 * intercepts pointer events; hide it before clicking.
 */
export async function dismissCookies(page: Page): Promise<void> {
  const already = await page
    .evaluate((key) => window.localStorage.getItem(key), CONSENT_STORAGE_KEY)
    .catch(() => null);
  if (already === "essential" || already === "all") return;

  await page
    .evaluate(() => {
      for (const el of document.querySelectorAll("nextjs-portal")) {
        const node = el as HTMLElement;
        node.style.setProperty("pointer-events", "none", "important");
        node.style.setProperty("display", "none", "important");
      }
    })
    .catch(() => undefined);

  const banner = page.getByTestId("cookie-banner");
  try {
    await banner.waitFor({ state: "visible", timeout: 20_000 });
  } catch {
    return;
  }
  await page.getByTestId("cookies-reject").click({ force: true });
  await banner.waitFor({ state: "hidden", timeout: 5_000 });
}
