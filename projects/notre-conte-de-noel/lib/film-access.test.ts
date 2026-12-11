import assert from "node:assert/strict";
import test from "node:test";
import { signFilmAccess, verifyFilmAccess } from "./film-access.ts";

test("le jeton HMAC se vérifie et n'est pas l'id brut", () => {
  process.env.FILM_TOKEN_SECRET = "test-film-secret";
  const token = signFilmAccess("order-abc");
  assert.doesNotMatch(token, /order-abc/);
  const parsed = verifyFilmAccess(token);
  assert.equal(parsed?.orderId, "order-abc");
  assert.equal(verifyFilmAccess("nimportequoi"), null);
});
