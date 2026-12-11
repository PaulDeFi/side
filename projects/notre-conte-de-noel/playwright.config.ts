import { defineConfig } from "@playwright/test";

const mobile = (width: number, height: number) => ({
  browserName: "chromium" as const,
  viewport: { width, height },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 2,
});

export default defineConfig({
  testDir: "./e2e",
  timeout: 180_000,
  expect: { timeout: 20_000 },
  fullyParallel: false,
  retries: 0,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "on-first-retry",
    channel: "chrome",
  },
  webServer: {
    command: "npx next dev --hostname 127.0.0.1 --port 3000",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: true,
    timeout: 120_000,
    env: {
      ...process.env,
      ADMIN_PASSWORD: "test-admin",
      ADMIN_SESSION_SECRET: "test-secret-please-change",
      NEXT_PUBLIC_SITE_URL: "http://127.0.0.1:3000",
    },
  },
  projects: [
    { name: "iphone-se", use: mobile(375, 667) },
    { name: "iphone-14", use: mobile(390, 844) },
    { name: "pixel-5", use: mobile(393, 851) },
  ],
});
