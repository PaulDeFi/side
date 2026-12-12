import assert from "node:assert/strict";
import { test } from "node:test";
import { PHOTO_MAX_BYTES, photoTooHeavy } from "./photo-prepare.ts";

test("refuse au-delà de 25 Mo, accepte en dessous", () => {
  assert.equal(PHOTO_MAX_BYTES, 25_000_000);
  assert.match(photoTooHeavy(25_000_001) ?? "", /25 Mo/);
  assert.equal(photoTooHeavy(25_000_000), null);
  assert.equal(photoTooHeavy(9_000_000), null);
});
