import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { EMPTY_DRAFT } from "./funnel.ts";
import { CLIENT_ERROR, publicErrorMessage } from "./http.ts";
import { createOrderInput, orderIsPaid, saveOrder } from "./orders.ts";
import { storePhoto } from "./photos.ts";
import { onReadonlyDeploy, supabaseConfigured, writableDataDir } from "./storage.ts";

test("sur Vercel le fallback disque pointe vers os.tmpdir()", () => {
  const env = { VERCEL: "1" } as NodeJS.ProcessEnv;
  assert.equal(onReadonlyDeploy(env), true);
  assert.equal(writableDataDir(env), path.join(tmpdir(), "ncdn-data"));
  assert.equal(supabaseConfigured({} as NodeJS.ProcessEnv), false);
});

test("un ENOENT / chemin serveur ne sort jamais côté client", () => {
  assert.equal(publicErrorMessage(new Error("ENOENT: no such file /var/task/.data/orders.json")), CLIENT_ERROR);
  assert.equal(publicErrorMessage(new Error("EACCES /tmp/ncdn")), CLIENT_ERROR);
  assert.equal(publicErrorMessage("Trop d'aperçus aujourd'hui depuis cette adresse."), "Trop d'aperçus aujourd'hui depuis cette adresse.");
});

test("prod sans Supabase : upload et saveOrder écrivent dans DATA_DIR, pas de crash", async () => {
  const prev = {
    node: process.env.NODE_ENV,
    vercel: process.env.VERCEL,
    data: process.env.DATA_DIR,
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY,
  };
  const dir = await mkdtemp(path.join(tmpdir(), "ncdn-qa-"));
  process.env.NODE_ENV = "production";
  process.env.VERCEL = "1";
  process.env.DATA_DIR = dir;
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  try {
    const stored = await storePhoto({
      buffer: Buffer.from("jpeg-bytes"),
      contentType: "image/jpeg",
      filename: "p.jpg",
    });
    assert.equal(stored.backend, "local");
    assert.ok(stored.path.includes(".jpg"));
    const order = createOrderInput({
      email: "paul@instatech.fr",
      draft: EMPTY_DRAFT,
      previewSvg: "<svg />",
    });
    await saveOrder(order);
    assert.equal(orderIsPaid(order), false);
  } finally {
    process.env.NODE_ENV = prev.node;
    if (prev.vercel) process.env.VERCEL = prev.vercel;
    else delete process.env.VERCEL;
    if (prev.data) process.env.DATA_DIR = prev.data;
    else delete process.env.DATA_DIR;
    if (prev.url) process.env.SUPABASE_URL = prev.url;
    else delete process.env.SUPABASE_URL;
    if (prev.key) process.env.SUPABASE_SERVICE_ROLE_KEY = prev.key;
    else delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    await rm(dir, { recursive: true, force: true });
  }
});
