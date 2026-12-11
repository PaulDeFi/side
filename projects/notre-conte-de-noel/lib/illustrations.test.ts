import assert from "node:assert/strict";
import test from "node:test";
import { carouselFrames, funnelIllustration, illustrationExists } from "./illustrations.ts";
import { FILM_STILLS } from "./stills.ts";

test("sans fichiers sur assets/funnel-illustrations, le carrousel reprend les stills", () => {
  assert.equal(illustrationExists("/illustrations/carousel-living-room.webp"), false);
  assert.equal(funnelIllustration("destinataire"), null);
  const frames = carouselFrames();
  assert.equal(frames.length, FILM_STILLS.length);
  assert.equal(frames[0]?.src, FILM_STILLS[0].src);
});
