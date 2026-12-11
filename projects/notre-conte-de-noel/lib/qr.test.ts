import assert from "node:assert/strict";
import test from "node:test";
import { qrModules, qrSvg } from "./qr.ts";

test("QR SVG contient des modules et le motif de recherche", () => {
  const url = "https://instatech.fr/offrir/surprise?id=abc";
  const svg = qrSvg(url);
  assert.match(svg, /<svg/);
  assert.match(svg, /<rect/);
  const mod = qrModules(url);
  assert.equal(mod.length, 33);
  assert.equal(mod[0][0], true);
});
