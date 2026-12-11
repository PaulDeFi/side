import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { createTestimonial, listPublishedTestimonials, saveTestimonial, validateTestimonial } from "./testimonials.ts";

test("un avis sans prénom, note ou texte est refusé", () => {
  assert.equal(validateTestimonial({ firstName: "L", rating: 5, body: "Super film ce soir." }), "Indiquez le prénom du testeur.");
  assert.equal(validateTestimonial({ firstName: "Léa", rating: 6, body: "Super film ce soir." }), "La note va de 1 à 5.");
  assert.equal(validateTestimonial({ firstName: "Léa", rating: 5, body: "Trop court" }), "L'avis est trop court.");
});

test("listPublishedTestimonials ignore les brouillons, y compris en local", async () => {
  const prev = {
    data: process.env.DATA_DIR,
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY,
  };
  const dir = await mkdtemp(path.join(tmpdir(), "ncdn-avis-"));
  process.env.DATA_DIR = dir;
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  try {
    await saveTestimonial(
      createTestimonial({
        firstName: "Léa",
        rating: 5,
        body: "Nous avons regardé le film toute la famille.",
        published: true,
        consent: true,
      }),
    );
    await saveTestimonial(
      createTestimonial({
        firstName: "Marc",
        rating: 4,
        body: "Brouillon, pas encore d'accord pour publier.",
        published: false,
      }),
    );
    const published = await listPublishedTestimonials();
    assert.equal(published.length, 1);
    assert.equal(published[0]?.firstName, "Léa");
  } finally {
    process.env.DATA_DIR = prev.data;
    if (prev.url) process.env.SUPABASE_URL = prev.url;
    else delete process.env.SUPABASE_URL;
    if (prev.key) process.env.SUPABASE_SERVICE_ROLE_KEY = prev.key;
    else delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    await rm(dir, { recursive: true, force: true });
  }
});
