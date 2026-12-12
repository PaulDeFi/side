import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { COMPANY, LEGAL_REQUIRED_PHRASES } from "./legal.ts";

const pages = [
  "app/mentions-legales/page.tsx",
  "app/cgv/page.tsx",
  "app/confidentialite/page.tsx",
  "app/cookies/page.tsx",
  "app/retractation/page.tsx",
];

test("les pages légales existent et portent les mentions obligatoires", () => {
  const blob = pages
    .map((file) => readFileSync(path.join(process.cwd(), file), "utf8"))
    .join("\n")
    .toLowerCase();
  for (const phrase of LEGAL_REQUIRED_PHRASES) {
    assert.ok(blob.includes(phrase.toLowerCase()), `manque « ${phrase} »`);
  }
});

test("l'éditeur est renseigné, SIRET et TVA intra remplis", () => {
  assert.equal(COMPANY.legalName, "Paul Laulan");
  assert.equal(COMPANY.tradeName, "Notre Conte de Noël");
  assert.match(COMPANY.forme, /micro-entrepreneur/);
  assert.match(COMPANY.adresse, /Issy-les-Moulineaux/);
  assert.equal(COMPANY.siret, "921 062 188 00013");
  assert.equal(COMPANY.vatNumber, "FR53921062188");
  assert.equal(COMPANY.email, "paul@instatech.fr");
  assert.match(COMPANY.host, /Vercel/);
  const blob = ["lib/legal.ts", ...pages]
    .map((file) => readFileSync(path.join(process.cwd(), file), "utf8"))
    .join("\n");
  assert.match(blob, /921 062 188 00013/);
  assert.match(blob, /FR53921062188/);
  assert.match(blob, /C\.siret/);
  assert.match(blob, /C\.vatNumber/);
  assert.doesNotMatch(blob, /\[À COMPLÉTER : SIRET\]/i);
});

test("régime de TVA renseigné, médiateur encore à compléter", () => {
  assert.doesNotMatch(COMPANY.vatRegime, /À COMPLÉTER/);
  assert.match(COMPANY.vatRegime, /Assujetti/);
  assert.match(COMPANY.vatRegime, /TVA 20 %/);
  assert.match(COMPANY.vatRegime, /FR53921062188/);
  assert.equal(COMPANY.vatIncluded, "TVA 20 % incluse");
  assert.match(COMPANY.mediateur, /À COMPLÉTER/);
  assert.doesNotMatch(COMPANY.mediateur, /FEVAD|CM2C|Medicys|CNPM/i);
  const blob = [...pages, "components/offer-form.tsx"]
    .map((file) => readFileSync(path.join(process.cwd(), file), "utf8"))
    .join("\n");
  assert.match(blob, /C\.vatRegime|COMPANY\.vatIncluded/);
  assert.match(blob, /C\.mediateur/);
  assert.match(blob, /vatIncluded/);
});

test("pas de faux prix barré dans les pages légales", () => {
  const cgv = readFileSync(path.join(process.cwd(), "app/cgv/page.tsx"), "utf8");
  assert.doesNotMatch(cgv, /89,90/);
});

test("pas de jargon d'atelier sur les pages publiques", () => {
  const files = [
    "app/cgv/page.tsx",
    "app/cookies/page.tsx",
    "app/confidentialite/page.tsx",
    "app/offre/page.tsx",
    "components/funnel-wizard.tsx",
    "components/retract-form.tsx",
    "app/api/checkout/route.ts",
  ];
  const blob = files.map((file) => readFileSync(path.join(process.cwd(), file), "utf8")).join("\n");
  assert.doesNotMatch(blob, /Pas de prix barré/);
  assert.doesNotMatch(blob, /paiement simulé/);
  assert.doesNotMatch(blob, /même poids visuel/);
  assert.doesNotMatch(blob, /ROAS hors Meta/);
  assert.doesNotMatch(blob, /Clauses types et DPA/);
  assert.doesNotMatch(blob, /En production, elle partira/);
});

test("désinscription : le GET ne mute plus l'état", () => {
  const page = readFileSync(path.join(process.cwd(), "app/desinscription/page.tsx"), "utf8");
  assert.doesNotMatch(page, /saveOrder/);
  const api = readFileSync(path.join(process.cwd(), "app/api/unsubscribe/route.ts"), "utf8");
  assert.match(api, /export const POST/);
});

test("la home ne parle plus de figures de papier ni de sosie", () => {
  const home = readFileSync(path.join(process.cwd(), "components/home-page.tsx"), "utf8");
  assert.doesNotMatch(home, /figures de papier/i);
  assert.doesNotMatch(home, /sosie/i);
  assert.doesNotMatch(home, /livre ouvert/i);
  assert.match(home, /Créer mon film/);
  assert.match(home, /vous en êtes les héros/i);
});

test("la marque n'emprunte ni le rouge ni les polices de Joshua", () => {
  const css = readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8");
  const layout = readFileSync(path.join(process.cwd(), "app/layout.tsx"), "utf8");
  assert.match(css, /--primary: #b3202a/);
  assert.doesNotMatch(css, /--primary: #c8102e/);
  assert.match(layout, /Fraunces/);
  assert.match(layout, /Nunito_Sans/);
  assert.doesNotMatch(layout, /Onest|Cormorant|Gabarito|Figtree/);
});

test("la LP et /offre parlent à la voix active", () => {
  const blob = [
    "components/home-page.tsx",
    "app/offre/page.tsx",
    "components/offer-form.tsx",
    "app/aide/page.tsx",
  ]
    .map((file) => readFileSync(path.join(process.cwd(), file), "utf8"))
    .join("\n");
  assert.match(blob, /Vous envoyez des photos, nous créons les personnages/);
  assert.match(blob, /Vous commandez le film, une fois/);
  assert.match(blob, /TVA 20 % incluse/);
  assert.doesNotMatch(blob, /Le film est créé/);
  assert.doesNotMatch(blob, /est mis en scène/);
  assert.doesNotMatch(blob, /n'est affiché/);
  assert.doesNotMatch(blob, /Les options sont décochées/);
  assert.doesNotMatch(blob, /elle est effacée/);
});

test("CGV : 24 h pour le scénario, pas 12 h, clôture 21 à 23 h 59, midi le 24", () => {
  const cgv = readFileSync(path.join(process.cwd(), "app/cgv/page.tsx"), "utf8");
  assert.doesNotMatch(cgv, /validé sous 12/);
  assert.match(cgv, /SCENARIO_VALIDATION/);
  assert.match(cgv, /ORDER_DEADLINE/);
  assert.match(cgv, /retouchLabel/);
  assert.match(cgv, /PHOTO_RETENTION/);
});
