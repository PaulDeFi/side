import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { HERO_TALL_SRC, HERO_WIDE_SRC } from "./hero-media.ts";

test("hero : pas de source mp4 tant que le fichier n'est pas dans public/films", () => {
  const tall = path.join(process.cwd(), "public/films/hero-9x16.mp4");
  const wide = path.join(process.cwd(), "public/films/hero-16x9.mp4");
  assert.equal(HERO_TALL_SRC, existsSync(tall) ? "/films/hero-9x16.mp4" : null);
  assert.equal(HERO_WIDE_SRC, existsSync(wide) ? "/films/hero-16x9.mp4" : null);
  assert.equal(existsSync(tall), false);
  assert.equal(HERO_TALL_SRC, null);
});
