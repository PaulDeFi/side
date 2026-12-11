import assert from "node:assert/strict";
import test from "node:test";
import { applyPortrait } from "./portraits.ts";

test("chaque portrait s'ajoute sans écraser les précédents", () => {
  const first = applyPortrait({}, "recipient", "/p/lea.jpg");
  const second = applyPortrait(first, "buyer", "/p/paul.jpg");
  assert.equal(first.recipient, "/p/lea.jpg");
  assert.equal(first.buyer, undefined);
  assert.equal(second.recipient, "/p/lea.jpg");
  assert.equal(second.buyer, "/p/paul.jpg");
});
