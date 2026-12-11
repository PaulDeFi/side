import { defineConfig } from "@playwright/test";

const isSmoke = Boolean(process.env.SITE_URL);
const baseURL = (process.env.SITE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");

const mobile = (width: number, height: number) => ({
  browserName: "chromium" as const,
  viewport: { width, height },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 2,
});

const localEnv = {
  ...process.env,
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || "test-admin",
  ADMIN_SESSION_SECRET: process.env.ADMIN_SESSION_SECRET || "test-secret-please-change",
  FILM_TOKEN_SECRET: process.env.FILM_TOKEN_SECRET || "test-film-token-secret",
  NEXT_PUBLIC_SITE_URL: baseURL,
  PREVIEW_IMAGE_PROVIDER: "mock",
  PREVIEW_AI_MAX_PER_IP: "50",
  PREVIEW_MAX_PER_IP: "200",
  NCDN_READONLY_FS: "1",
};

export default defineConfig({
  testDir: "./e2e",
  timeout: 180_000,
  expect: { timeout: 20_000 },
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: process.env.CI ? [["github"], ["list"]] : [["list"]],
  use: {
    baseURL,
    trace: "on-first-retry",
    channel: "chrome",
  },
  webServer: isSmoke
    ? undefined
    : {
        command: "npx next dev --hostname 127.0.0.1 --port 3000",
        url: "http://127.0.0.1:3000",
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
        env: localEnv,
      },
  projects: isSmoke
    ? [{ name: "smoke", use: mobile(390, 844), testMatch: /smoke\.spec\.ts/ }]
    : [
<<<<<<< HEAD
        { name: "iphone-se", use: mobile(375, 667), testIgnore: /smoke\.spec\.ts|lighthouse\.spec\.ts|blocking\.spec\.ts|attribution\.spec\.ts|qa-prod\.spec\.ts|parity\.spec\.ts|qa2\.spec\.ts|qa3\.spec\.ts|qa4\.spec\.ts|home\.spec\.ts/ },
        { name: "iphone-14", use: mobile(390, 844), testIgnore: /smoke\.spec\.ts|lighthouse\.spec\.ts|blocking\.spec\.ts|attribution\.spec\.ts|qa-prod\.spec\.ts|qa2\.spec\.ts|qa3\.spec\.ts|qa4\.spec\.ts|home\.spec\.ts/ },
        { name: "pixel-5", use: mobile(393, 851), testIgnore: /smoke\.spec\.ts|lighthouse\.spec\.ts|blocking\.spec\.ts|attribution\.spec\.ts|qa-prod\.spec\.ts|parity\.spec\.ts|qa2\.spec\.ts|qa3\.spec\.ts|qa4\.spec\.ts|home\.spec\.ts/ },
        {
          name: "desktop",
          use: { viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false },
          testIgnore: /smoke\.spec\.ts|lighthouse\.spec\.ts|blocking\.spec\.ts|attribution\.spec\.ts|qa-prod\.spec\.ts|qa2\.spec\.ts|qa3\.spec\.ts|qa4\.spec\.ts|home\.spec\.ts/,
        },
        { name: "lighthouse", testMatch: /lighthouse\.spec\.ts/ },
        { name: "checks", use: mobile(390, 844), testMatch: /blocking\.spec\.ts|attribution\.spec\.ts|qa-prod\.spec\.ts|qa2\.spec\.ts|qa3\.spec\.ts|qa4\.spec\.ts|home\.spec\.ts/ },
=======
        { name: "iphone-se", use: mobile(375, 667), testIgnore: /smoke\.spec\.ts|lighthouse\.spec\.ts|blocking\.spec\.ts|attribution\.spec\.ts|qa-prod\.spec\.ts|parity\.spec\.ts|qa2\.spec\.ts|qa3\.spec\.ts|home\.spec\.ts/ },
        { name: "iphone-14", use: mobile(390, 844), testIgnore: /smoke\.spec\.ts|lighthouse\.spec\.ts|blocking\.spec\.ts|attribution\.spec\.ts|qa-prod\.spec\.ts|qa2\.spec\.ts|qa3\.spec\.ts|home\.spec\.ts/ },
        { name: "pixel-5", use: mobile(393, 851), testIgnore: /smoke\.spec\.ts|lighthouse\.spec\.ts|blocking\.spec\.ts|attribution\.spec\.ts|qa-prod\.spec\.ts|parity\.spec\.ts|qa2\.spec\.ts|qa3\.spec\.ts|home\.spec\.ts/ },
        {
          name: "desktop",
          use: { viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false },
          testIgnore: /smoke\.spec\.ts|lighthouse\.spec\.ts|blocking\.spec\.ts|attribution\.spec\.ts|qa-prod\.spec\.ts|qa2\.spec\.ts|qa3\.spec\.ts|home\.spec\.ts/,
        },
        { name: "lighthouse", testMatch: /lighthouse\.spec\.ts/ },
        { name: "checks", use: mobile(390, 844), testMatch: /blocking\.spec\.ts|attribution\.spec\.ts|qa-prod\.spec\.ts|qa2\.spec\.ts|qa3\.spec\.ts|home\.spec\.ts/ },
>>>>>>> 50c15ce (Redesign the home as a 3D film LP and write copy in the active voice.)
      ],
});
