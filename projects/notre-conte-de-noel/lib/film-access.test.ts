import assert from "node:assert/strict";
import test from "node:test";
import {
  recipientFilmPath,
  signFilmAccess,
  signGiftAccess,
  surprisePath,
  verifyFilmAccess,
  verifyGiftAccess,
} from "./film-access.ts";

test("le jeton HMAC se vérifie et n'est pas l'id brut", () => {
  process.env.FILM_TOKEN_SECRET = "test-film-secret";
  const token = signFilmAccess("order-abc");
  assert.doesNotMatch(token, /order-abc/);
  const parsed = verifyFilmAccess(token);
  assert.equal(parsed?.orderId, "order-abc");
  assert.equal(verifyFilmAccess("nimportequoi"), null);
});

test("le jeton destinataire n'est pas le jeton film ni le customerToken", () => {
  process.env.FILM_TOKEN_SECRET = "test-film-secret";
  const orderId = "11111111-1111-4111-8111-111111111111";
  const gift = signGiftAccess(orderId);
  const film = signFilmAccess(orderId);
  assert.notEqual(gift, film);
  assert.equal(verifyGiftAccess(gift)?.orderId, orderId);
  assert.equal(verifyFilmAccess(gift), null);
  assert.equal(verifyGiftAccess(film), null);
  assert.equal(verifyGiftAccess(orderId), null);
  assert.doesNotMatch(surprisePath(orderId), new RegExp(orderId));
  assert.match(surprisePath(orderId), /\/offrir\/surprise\?t=/);
  assert.match(recipientFilmPath(orderId), /\?t=/);
  assert.doesNotMatch(recipientFilmPath(orderId), /token=/);
});
