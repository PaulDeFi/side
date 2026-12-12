import { expect, test } from "@playwright/test";
import { spawnSync } from "node:child_process";
import path from "node:path";

test("Lighthouse mobile sur l'accueil", async ({ baseURL }) => {
  test.setTimeout(150_000);
  const script = path.join(process.cwd(), "scripts", "lighthouse-mobile.mjs");
  const result = spawnSync(process.execPath, [script, baseURL ?? "http://127.0.0.1:3000"], {
    encoding: "utf8",
    env: process.env,
    timeout: 120_000,
  });
  if (result.stdout) console.log(result.stdout);
  if (result.stderr) console.error(result.stderr);
  expect(result.status, result.stderr || result.stdout || "Lighthouse a échoué").toBe(0);
});
