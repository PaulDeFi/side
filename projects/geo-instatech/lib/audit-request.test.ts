import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { appendAuditRequest, formatDemande, parseAuditRequest } from "./audit-request.ts";

test("a request keeps the domain and the email", () => {
  const parsed = parseAuditRequest({
    website: "https://www.Garden-Concepts.fr/realisations",
    email: "  Florian@Garden-Concepts.fr ",
  });
  assert.deepEqual(parsed, {
    ok: true,
    request: { site: "garden-concepts.fr", email: "florian@garden-concepts.fr" },
  });
});

test("a missing site or email is refused", () => {
  assert.deepEqual(parseAuditRequest({ website: "", email: "a@b.fr" }), {
    ok: false,
    message: "Indiquez un site web.",
  });
  assert.deepEqual(parseAuditRequest({ website: "garden-concepts.fr", email: "florian" }), {
    ok: false,
    message: "Indiquez un e-mail.",
  });
  assert.equal(parseAuditRequest(null).ok, false);
});

test("a saved request names the site, the email, and the two parts of the audit", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "audit-request-"));
  const at = new Date("2026-12-08T20:10:00.000Z");
  await appendAuditRequest(
    dir,
    { site: "garden-concepts.fr", email: "florian@garden-concepts.fr" },
    at,
  );
  const written = await readFile(path.join(dir, "demandes.md"), "utf8");
  assert.equal(
    written,
    formatDemande({ site: "garden-concepts.fr", email: "florian@garden-concepts.fr" }, at),
  );
  assert.match(written, /garden-concepts\.fr/);
  assert.match(written, /florian@garden-concepts\.fr/);
  assert.match(written, /ChatGPT, Claude et Google/);
  assert.match(written, /se laisse lire/);
});
