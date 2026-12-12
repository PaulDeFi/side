import assert from "node:assert/strict";
import test from "node:test";
import { assertImageFile, purgeExpiredPhotos } from "./photos.ts";

test("refuse une photo trop lourde ou un PDF, accepte HEIC", () => {
  assert.match(assertImageFile("image/png", 26_000_000) ?? "", /25 Mo/);
  assert.equal(assertImageFile("image/png", 9_000_000), null);
  assert.match(assertImageFile("application/pdf", 100) ?? "", /Format/);
  assert.equal(assertImageFile("image/jpeg", 100), null);
  assert.equal(assertImageFile("image/heic", 100, "IMG_1.HEIC"), null);
  assert.equal(assertImageFile("application/octet-stream", 100, "IMG_1.heic"), null);
});

test("ne purge la photo qu'après la date de rétention post-livraison", async () => {
  const kept = {
    photoPath: "keep.png",
    photosDeleteAfter: "2027-01-22T12:00:00.000Z",
    deliveredAt: "2026-12-23T12:00:00.000Z",
  };
  const gone = {
    photoPath: "gone.png",
    photosDeleteAfter: "2026-12-20T12:00:00.000Z",
    deliveredAt: "2026-11-20T12:00:00.000Z",
  };
  const removed = await purgeExpiredPhotos([kept, gone], "2026-12-21T12:00:00.000Z");
  assert.deepEqual(removed, ["gone.png"]);
});
