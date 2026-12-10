import assert from "node:assert/strict";
import test from "node:test";
import {
  checkerHref,
  formatCheckVisit,
  readSiteQuery,
  readVisibilityResponse,
  visibilityReport,
} from "./visibility-check.ts";

test("the baseline report is a C and says the site is JavaScript", () => {
  const report = visibilityReport("zyf.ai");
  assert.equal(report.host, "zyf.ai");
  assert.equal(report.score, 62);
  assert.equal(report.grade, "C");
  assert.deepEqual(
    report.fixes.map((fix) => fix.title),
    [
      "Le produit doit exister en HTML",
      "Ouvrir robots.txt aux robots des IA",
      "Publier sitemap.xml et un llms.txt",
      "Un titre et un seul H1",
      "Ajouter un schema Organization",
      "Une seule entité",
    ],
  );
  assert.match(report.summary, /JavaScript/);
  assert.match(report.summary, /HTML/);
});

test("an audit links to the checker with its site already filled", () => {
  assert.equal(
    checkerHref("https://habiteum.com/"),
    "/check?site=https%3A%2F%2Fhabiteum.com%2F",
  );
  assert.equal(readSiteQuery("https://habiteum.com/"), "https://habiteum.com/");
  assert.equal(readSiteQuery(["https://habiteum.com/", "other"]), "https://habiteum.com/");
  assert.equal(readSiteQuery(undefined), "");
});

test("a visit to the checker names the prospect it came from", () => {
  const at = new Date("2026-12-09T08:12:00.000Z");
  assert.equal(
    formatCheckVisit("habiteum.com", at),
    "check visit site=habiteum.com at=2026-12-09T08:12:00.000Z",
  );
  assert.equal(formatCheckVisit("", at), "check visit site=none at=2026-12-09T08:12:00.000Z");
});

test("a check response is either the report or a short error", () => {
  const report = visibilityReport("zyf.ai");
  assert.deepEqual(readVisibilityResponse(200, report), { ok: true, report });
  assert.deepEqual(readVisibilityResponse(400, { error: "Indiquez un site web." }), {
    ok: false,
    message: "Indiquez un site web.",
  });
  assert.equal(readVisibilityResponse(200, {}).ok, false);
});
