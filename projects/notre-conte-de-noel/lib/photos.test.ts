import assert from "node:assert/strict";
import test from "node:test";
import { assertImageFile, purgeExpiredPhotos } from "./photos.ts";

test("refuse une photo trop lourde ou un PDF", () => {
  assert.match(assertImageFile("image/png", 6_000_000) ?? "", /5 Mo/);
  assert.match(assertImageFile("application/pdf", 100) ?? "", /Format/);
  assert.equal(assertImageFile("image/jpeg", 100), null);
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
