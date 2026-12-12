import assert from "node:assert/strict";
import test from "node:test";
import { EMPTY_DRAFT } from "./funnel.ts";
import { generateStoryPreview, templateStoryPreview } from "./chapters.ts";

test("gabarit : Il était une fois + 6 titres", () => {
  const story = templateStoryPreview({
    ...EMPTY_DRAFT,
    recipientFirstName: "Léa",
    place: "Au travail",
    funnyMemory: "Un cadeau raté",
  });
  assert.match(story.opening, /^Il était une fois/i);
  assert.equal(story.chapters.length, 6);
  assert.equal(story.model, "fallback-template");
  const ines = templateStoryPreview({
    ...EMPTY_DRAFT,
    recipientFirstName: "Inès",
  });
  assert.match(ines.chapters[0] || "", /d'Inès/);
  assert.doesNotMatch(ines.chapters[0] || "", /de Inès/);
});

test("sans ANTHROPIC_API_KEY, generateStoryPreview reste sur le gabarit", async () => {
  const prev = process.env.ANTHROPIC_API_KEY;
  delete process.env.ANTHROPIC_API_KEY;
  const story = await generateStoryPreview({ ...EMPTY_DRAFT, recipientFirstName: "Thomas" });
  assert.match(story.opening, /Thomas/);
  assert.equal(story.chapters.length, 6);
  if (prev) process.env.ANTHROPIC_API_KEY = prev;
});
