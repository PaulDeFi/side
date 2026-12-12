import assert from "node:assert/strict";
import test from "node:test";
import { carouselFrames, funnelIllustration, illustrationExists } from "./illustrations.ts";
import { FILM_STILLS } from "./stills.ts";

test("sans les anciens fichiers /illustrations, le carrousel prend /funnel/home", () => {
  assert.equal(illustrationExists("/illustrations/carousel-living-room.webp"), false);
  assert.equal(illustrationExists("/funnel/home/carousel-01-couple-cafe.webp"), true);
  assert.equal(funnelIllustration("destinataire"), null);
  assert.equal(funnelIllustration("chanson")?.src, "/funnel/chanson/oui.webp");
  const frames = carouselFrames();
  assert.equal(frames.length, 12);
  assert.equal(frames[0]?.src, "/funnel/home/carousel-01-couple-cafe.webp");
  assert.notEqual(frames[0]?.src, FILM_STILLS[0].src);
});
