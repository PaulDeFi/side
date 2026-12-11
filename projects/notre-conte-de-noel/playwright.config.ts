import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 120_000,
  expect: { timeout: 15_000 },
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
    { name: "iphone-se", use: { ...devices["iPhone SE"] } },
    { name: "iphone-14", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: "pixel-5", use: { ...devices["Pixel 5"] } },
  ],
});
