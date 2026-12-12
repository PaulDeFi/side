import assert from "node:assert/strict";
import test from "node:test";
import { parseByteRange } from "./http-range.ts";

test("Range bytes : plein fichier, suffixe, 416", () => {
  assert.equal(parseByteRange(null, 1000), null);
  assert.deepEqual(parseByteRange("bytes=0-99", 1000), { start: 0, end: 99 });
  assert.deepEqual(parseByteRange("bytes=500-", 1000), { start: 500, end: 999 });
  assert.deepEqual(parseByteRange("bytes=-100", 1000), { start: 900, end: 999 });
  assert.equal(parseByteRange("bytes=1000-1001", 1000), "unsatisfiable");
  assert.equal(parseByteRange("cats=0-1", 1000), "unsatisfiable");
});
