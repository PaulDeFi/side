import assert from "node:assert/strict";
import test from "node:test";
import { EMPTY_DRAFT } from "./funnel.ts";
import { buildPosterSvg, posterTitle } from "./preview.ts";

test("l'affiche SVG porte les prénoms et une mention IA", () => {
  const draft = { ...EMPTY_DRAFT, buyerFirstName: "Paul", recipientFirstName: "Léa" };
  const svg = buildPosterSvg(draft);
  assert.match(svg, /Léa/);
  assert.match(svg, /conte assisté par IA/);
  assert.equal(posterTitle(draft), "Léa");
});

test("un couple joint les deux prénoms", () => {
  const draft = {
    ...EMPTY_DRAFT,
    recipient: "partenaire" as const,
    buyerFirstName: "Paul",
    recipientFirstName: "Léa",
  };
  assert.equal(posterTitle(draft), "Paul & Léa");
});
