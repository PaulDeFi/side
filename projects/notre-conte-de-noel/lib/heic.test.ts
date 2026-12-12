import assert from "node:assert/strict";
import { test } from "node:test";
import { isHeicFile } from "./heic.ts";

test("reconnaît un fichier HEIC iPhone, pas un JPEG", () => {
  assert.equal(isHeicFile({ name: "IMG_0001.HEIC", type: "" }), true);
  assert.equal(isHeicFile({ name: "face.heif", type: "image/heif" }), true);
  assert.equal(isHeicFile({ name: "face.jpg", type: "image/jpeg" }), false);
  assert.equal(isHeicFile({ name: "face.png", type: "image/png" }), false);
});
