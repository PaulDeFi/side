import assert from "node:assert/strict";
import { test } from "node:test";
import { PHOTO_TO_PIXAR_PAIRS } from "./photo-to-pixar.ts";

test("home : Léa, Paul, et deux couples sans libellé interne", () => {
  assert.equal(PHOTO_TO_PIXAR_PAIRS.length, 4);
  assert.equal(
    PHOTO_TO_PIXAR_PAIRS.every((p) => Boolean(p.photo && p.film)),
    true,
  );
  assert.equal(
    PHOTO_TO_PIXAR_PAIRS.some((p) => /bientôt/i.test(p.name)),
    false,
  );
  const lea = PHOTO_TO_PIXAR_PAIRS.find((p) => p.id === "lea");
  const paul = PHOTO_TO_PIXAR_PAIRS.find((p) => p.id === "paul");
  assert.equal(lea?.name, "Léa");
  assert.ok(lea?.photo?.includes("lea"));
  assert.ok(lea?.film?.includes("lea"));
  assert.equal(paul?.name, "Paul");
  assert.ok(paul?.photo?.includes("paul"));
  assert.ok(paul?.film?.includes("paul"));
  assert.equal(PHOTO_TO_PIXAR_PAIRS.some((p) => p.id === "couple-f"), false);
  for (const id of ["couple-d", "couple-e"] as const) {
    const pair = PHOTO_TO_PIXAR_PAIRS.find((p) => p.id === id);
    assert.ok(pair?.photo?.includes("/examples/couple-"));
    assert.ok(pair?.film?.includes("/examples/couple-"));
    assert.equal(pair?.name, "");
    assert.doesNotMatch(pair?.name || "", /Couple [DE]/);
  }
});
