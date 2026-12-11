import assert from "node:assert/strict";
import test from "node:test";
import { resetTurnstileWarning, turnstileEnabled, verifyTurnstile } from "./rate-limit.ts";

test("sans clés Turnstile, on n'exige pas le widget (prod comprise)", async () => {
  resetTurnstileWarning();
  const env = { NODE_ENV: "production" } as NodeJS.ProcessEnv;
  assert.equal(turnstileEnabled(env), false);
  assert.equal(await verifyTurnstile(undefined, "203.0.113.9", env), true);
});

test("une seule clé Turnstile ne suffit pas", () => {
  assert.equal(turnstileEnabled({ TURNSTILE_SECRET_KEY: "only-secret" } as NodeJS.ProcessEnv), false);
  assert.equal(
    turnstileEnabled({ NEXT_PUBLIC_TURNSTILE_SITE_KEY: "only-site" } as NodeJS.ProcessEnv),
    false,
  );
});

test("les deux clés activent Turnstile, token manquant = refus", async () => {
  const env = {
    TURNSTILE_SECRET_KEY: "secret",
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: "site",
  } as NodeJS.ProcessEnv;
  assert.equal(turnstileEnabled(env), true);
  assert.equal(await verifyTurnstile(undefined, "1.1.1.1", env), false);
});
