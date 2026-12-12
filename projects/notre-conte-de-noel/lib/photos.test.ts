import assert from "node:assert/strict";
import test from "node:test";
import { assertImageFile, purgeExpiredPhotos, purgePreviewPhotos } from "./photos.ts";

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

test("aperçu sans commande : photo effacée après 7 jours, orphelin aussi", async () => {
  const previewGone = {
    photoPath: "preview/old.jpg",
    photosDeleteAfter: "2026-12-10T12:00:00.000Z",
  };
  const previewKept = {
    photoPath: "preview/fresh.jpg",
    photosDeleteAfter: "2026-12-18T12:00:00.000Z",
  };
  const now = "2026-12-17T12:00:00.000Z";
  const fromOrders = await purgeExpiredPhotos([previewGone, previewKept], now);
  assert.deepEqual(fromOrders, ["preview/old.jpg"]);
  const orphans = await purgePreviewPhotos([], now, [
    { path: "2026-12-01/orphan.jpg", createdAt: "2026-12-01T00:00:00.000Z" },
    { path: "2026-12-16/new.jpg", createdAt: "2026-12-16T00:00:00.000Z" },
  ]);
  assert.deepEqual(orphans, ["2026-12-01/orphan.jpg"]);
});
