import assert from "node:assert/strict";
import test from "node:test";
import { helloLine } from "./greeting.ts";

test("jamais « Bonjour , »", () => {
  assert.equal(helloLine(""), "Bonjour,");
  assert.equal(helloLine("   "), "Bonjour,");
  assert.equal(helloLine(undefined), "Bonjour,");
  assert.equal(helloLine("Léa"), "Bonjour Léa,");
});
