import assert from "node:assert/strict";
import { test } from "node:test";
import { PHOTO_TO_PIXAR_PAIRS } from "./photo-to-pixar.ts";

test("home : 3 paires photo → Pixar, Léa et Paul restent", () => {
  assert.equal(PHOTO_TO_PIXAR_PAIRS.length, 3);
  const lea = PHOTO_TO_PIXAR_PAIRS.find((p) => p.id === "lea");
  const paul = PHOTO_TO_PIXAR_PAIRS.find((p) => p.id === "paul");
  const soon = PHOTO_TO_PIXAR_PAIRS.find((p) => p.id === "soon");
  assert.equal(lea?.name, "Léa");
  assert.ok(lea?.photo?.includes("lea"));
  assert.ok(lea?.film?.includes("lea"));
  assert.equal(paul?.name, "Paul");
  assert.ok(paul?.photo?.includes("paul"));
  assert.ok(paul?.film?.includes("paul"));
  assert.equal(soon?.photo, undefined);
  assert.equal(soon?.film, undefined);
});
