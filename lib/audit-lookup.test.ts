import assert from "node:assert/strict";
import test from "node:test";
import { listCompanyRecords } from "./audit-records.ts";
import { lookupAudit, normalizeDomain, type AuditSite } from "./audit-lookup.ts";

const sites: readonly AuditSite[] = listCompanyRecords().map((record) => ({
  slug: record.slug,
  site: record.site,
}));

test("recorded sites are the twenty known domains", () => {
  assert.deepEqual(
    sites.map((site) => normalizeDomain(site.site)),
    [
      "masterrenovation92.fr",
      "lartdelafinition.fr",
      "haservices-batiments.fr",
      "habiteum.com",
      "renovation-serrero.fr",
      "renovinterieur.fr",
      "rolitech.fr",
      "helmo-renovation.fr",
      "arcenciel-renovation.fr",
      "adkrenovation.com",
      "pertosadesign.fr",
      "probatis.fr",
      "creativ-habitat.com",
      "laprovencalederenovation.com",
      "ca-renovation-toulouse.fr",
      "paroledebain.fr",
      "groupe-renov.fr",
      "dis-bordeaux.fr",
      "renocemhabitat.com",
      "renoveo-nantes.fr",
    ],
  );
});

test("a known domain opens its audit after www, scheme, and slash are removed", () => {
  const cases: readonly (readonly [string, string])[] = [
    ["https://www.masterrenovation92.fr/", "master-renovation"],
    ["http://masterrenovation92.fr", "master-renovation"],
    ["WWW.MASTERRENOVATION92.FR/", "master-renovation"],
    ["https://www.lartdelafinition.fr/contact/", "art-de-la-finition"],
    ["//lartdelafinition.fr", "art-de-la-finition"],
    ["https://haservices-batiments.fr", "ha-services"],
    ["habiteum.com/", "habiteum"],
    ["https://www.habiteum.com.?ref=1", "habiteum"],
    ["https://www.renovation-serrero.fr/", "serrero"],
    ["renovation-serrero.fr", "serrero"],
  ];

  for (const [website, slug] of cases) {
    assert.deepEqual(lookupAudit(website, sites), {
      status: "found",
      slug,
      href: `/audits/${slug}`,
    });
  }
});

test("an unknown domain stays unmatched", () => {
  assert.deepEqual(lookupAudit("https://www.exemple.fr/", sites), {
    status: "missing",
    message: "L’audit n’est pas encore prêt.",
  });
  assert.equal(lookupAudit("blog.habiteum.com", sites).status, "missing");
  assert.equal(lookupAudit("notmasterrenovation92.fr", sites).status, "missing");
});

test("an empty or unreadable website is invalid", () => {
  for (const website of ["", "   ", "bonjour", "javascript:alert(1)", "https://"]) {
    assert.deepEqual(lookupAudit(website, sites), {
      status: "invalid",
      message: "Indiquez un site web.",
    });
  }
});

test("only a public hostname is kept", () => {
  assert.equal(normalizeDomain("https://user:pass@www.habiteum.com/a?q=<script>#x"), "habiteum.com");
  for (const website of [
    "http://127.0.0.1/",
    "http://169.254.169.254/",
    "http://127.0.0.1.nip.io/",
    "http://localhost/",
    "http://printer.local/",
    "http://app.internal/",
    "file:///etc/passwd",
    "https://habiteum.com/" + "a".repeat(2100),
  ]) {
    assert.equal(normalizeDomain(website), null, website);
  }
});

test("a slug that is not a page name does not navigate", () => {
  assert.equal(
    lookupAudit("exemple.fr", [{ slug: "../admin", site: "https://exemple.fr/" }]).status,
    "missing",
  );
});
