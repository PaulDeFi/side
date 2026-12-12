import assert from "node:assert/strict";
import { test } from "node:test";
import { nbspFr } from "./nbsp.ts";

test("nbspFr : une insécable avant ? ! : ;", () => {
  assert.equal(nbspFr("Pour quelle occasion ?"), "Pour quelle occasion\u00a0?");
  assert.equal(nbspFr("Attention !"), "Attention\u00a0!");
  assert.equal(nbspFr("Note : lire"), "Note\u00a0: lire");
  assert.equal(nbspFr("Liste ; suite"), "Liste\u00a0; suite");
  assert.equal(nbspFr("Sans ponctuation"), "Sans ponctuation");
  assert.equal(nbspFr("Qui est qui?"), "Qui est qui\u00a0?");
  assert.equal(nbspFr("https://instatech.fr"), "https://instatech.fr");
});
