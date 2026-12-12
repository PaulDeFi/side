import assert from "node:assert/strict";
import { test } from "node:test";
import { de, startsWithElision } from "./fr.ts";

test("de / d' : voyelle, h muet, h aspiré", () => {
  assert.equal(de("Inès"), "d'Inès");
  assert.equal(de("Léa"), "de Léa");
  assert.equal(de("Hélène"), "d'Hélène");
  assert.equal(de("Henri"), "d'Henri");
  assert.equal(de("Hugo"), "de Hugo");
  assert.equal(de("Hector"), "de Hector");
  assert.equal(de(""), "de");
  assert.equal(startsWithElision("Olivier"), true);
  assert.equal(startsWithElision("Paul"), false);
});
