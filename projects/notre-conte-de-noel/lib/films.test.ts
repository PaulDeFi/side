import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import {
  FILM_BUCKET,
  filmStorageKey,
  hydrateOrderArtifacts,
  isLocalFilmPath,
  persistFilmDeliverable,
  persistOrderArtifacts,
} from "./films.ts";
import { EMPTY_DRAFT } from "./funnel.ts";
import { createOrderInput } from "./orders.ts";
import { resetSupabaseWarning } from "./storage.ts";

test("films : clés de bucket vs chemins locaux", () => {
  assert.equal(FILM_BUCKET, process.env.FILM_BUCKET || "films");
  assert.equal(filmStorageKey("abc"), "abc/final.mp4");
  assert.equal(filmStorageKey("abc", "shots/shot-1.jpg"), "abc/shots/shot-1.jpg");
  assert.equal(isLocalFilmPath("/tmp/ncdn-data/films/x/final.mp4"), true);
  assert.equal(isLocalFilmPath("abc/final.mp4"), false);
});

test("films : sans Supabase, persist reste local (images clés, clips, voix, mp4)", async () => {
  const prev = { ...process.env };
  const dir = await mkdtemp(path.join(tmpdir(), "ncdn-films-"));
  resetSupabaseWarning();
  try {
    process.env.DATA_DIR = dir;
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    const order = createOrderInput({
      email: "test@instatech.fr",
      draft: { ...EMPTY_DRAFT, buyerFirstName: "Paul", recipientFirstName: "Léa" },
      previewSvg: "<svg></svg>",
      now: "2026-12-12T12:00:00.000Z",
    });
    const tree = path.join(dir, "films", order.id);
    mkdirSync(path.join(tree, "shots"), { recursive: true });
    mkdirSync(path.join(tree, "clips"), { recursive: true });
    mkdirSync(path.join(tree, "voice"), { recursive: true });
    writeFileSync(path.join(tree, "shots", "shot-1.jpg"), Buffer.from([1, 2, 3]));
    writeFileSync(path.join(tree, "clips", "plan-01.mp4"), Buffer.from([1, 2, 3, 4]));
    writeFileSync(path.join(tree, "voice", "shot-1.mp3"), Buffer.from([9, 9]));
    writeFileSync(path.join(tree, "final.mp4"), Buffer.from([7, 7, 7]));
    const artifacts = await persistOrderArtifacts(order.id);
    assert.equal(artifacts.backend, "local");
    assert.equal(artifacts.uploaded.length, 0);
    const stored = await persistFilmDeliverable(order, path.join(tree, "final.mp4"));
    assert.equal(stored.backend, "local");
    assert.equal(stored.filmPath, path.join(tree, "final.mp4"));
    const hydrated = await hydrateOrderArtifacts(order.id);
    assert.equal(hydrated.backend, "local");
    assert.equal(hydrated.downloaded.length, 0);
  } finally {
    for (const k of ["DATA_DIR", "SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]) {
      if (prev[k] !== undefined) process.env[k] = prev[k];
      else delete process.env[k];
    }
    resetSupabaseWarning();
  }
});
