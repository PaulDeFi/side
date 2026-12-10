import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { getCompanyRecord, listCompanyRecords } from "./audit-records.ts";
import { buildAuditView, type AuditView } from "./audit-view.ts";

const views = new Map(
  listCompanyRecords().map((record) => [record.slug, buildAuditView(record)]),
);

function view(slug: string): AuditView {
  const found = views.get(slug);
  assert.ok(found, slug);
  return found;
}

function questionView(slug: string, engine: string, questionId: string) {
  const found = view(slug).engines.find((item) => item.id === engine);
  assert.ok(found, engine);
  const question = found.questions.find((item) => item.id === questionId);
  assert.ok(question, questionId);
  return question;
}

test("the three question strings are copied from each audit", () => {
  const dir = path.join(process.cwd(), "audits");
  for (const record of listCompanyRecords()) {
    const source = fs.readFileSync(path.join(dir, `${record.slug}.md`), "utf8");
    assert.equal(record.questions.length, 3, record.slug);
    for (const question of record.questions) {
      assert.ok(source.includes(question.text), `${record.slug}: ${question.text}`);
    }
  }
});

test("result lines use the recorded answers, including one Claude pass per question", () => {
  assert.equal(
    view("master-renovation").result,
    "ChatGPT vous cite 5 fois sur 5, meilleur rang 1er. Gemini vous cite 0 fois sur 5. Perplexity vous cite 3 fois sur 5, meilleur rang 2e. Claude vous cite 1 fois sur 3, meilleur rang 2e.",
  );
  assert.equal(
    view("art-de-la-finition").result,
    "ChatGPT vous cite 3 fois sur 5, meilleur rang 1er. Gemini vous cite 0 fois sur 5. Perplexity vous cite 0 fois sur 5. Claude vous cite 0 fois sur 3.",
  );
  assert.equal(
    view("ha-services").result,
    "ChatGPT vous cite 4 fois sur 5, meilleur rang 3e. Gemini vous cite 0 fois sur 5. Perplexity vous cite 0 fois sur 5. Claude vous cite 0 fois sur 3.",
  );
  assert.equal(
    view("habiteum").result,
    "ChatGPT vous cite 1 fois sur 5, meilleur rang 2e. Gemini vous cite 0 fois sur 5. Perplexity vous cite 0 fois sur 5. Claude vous cite 0 fois sur 3.",
  );
  assert.equal(
    view("serrero").result,
    "ChatGPT vous cite 1 fois sur 5, meilleur rang 4e. Gemini vous cite 4 fois sur 5, meilleur rang 2e. Perplexity vous cite 4 fois sur 5, meilleur rang 1er. Claude vous cite 1 fois sur 3, meilleur rang 1er.",
  );
});

test("each question shows its text and the first three names", () => {
  const masterCore = questionView("master-renovation", "chatgpt", "core");
  assert.equal(
    masterCore.text,
    "Je cherche une entreprise de rénovation sérieuse à Boulogne-Billancourt pour refaire une salle de bain, tu me conseilles qui ?",
  );
  assert.equal(masterCore.note, null);
  assert.equal(masterCore.places[0]?.self, true);
  assert.deepEqual(
    masterCore.places.map((place) => place.name),
    ["Master Rénovation", "Plomberie de la Reine", "Laque & Renov"],
  );

  const habiteumCore = questionView("habiteum", "chatgpt", "core");
  assert.equal(habiteumCore.note, null);
  assert.equal(habiteumCore.places.some((place) => place.self), false);
  assert.equal(habiteumCore.places.length, 3);

  const masterThird = questionView("master-renovation", "chatgpt", "third");
  assert.equal(masterThird.text, "Qui contacter pour une rénovation d’appartement");
  assert.equal(masterThird.note, null);
  assert.deepEqual(
    masterThird.places.map((place) => place.name),
    ["Laque & Renov", "Groupe EPF", "Avenir Rénovations"],
  );
  assert.equal(masterThird.places.some((place) => place.self), false);
  assert.equal(masterThird.selfRank, 4);

  const serreroGemini = questionView("serrero", "gemini", "third");
  assert.equal(serreroGemini.text, "Rénovation d’appartement");
  assert.equal(serreroGemini.places.length, 0);
  assert.equal(
    serreroGemini.note,
    "La réponse parle du syndic, de l’urbanisme de la ville et d’un architecte d’intérieur, sans nom d’entreprise de travaux.",
  );

  const serreroPerplexity = questionView("serrero", "perplexity", "third");
  assert.equal(serreroPerplexity.note, null);
  assert.equal(serreroPerplexity.places[0]?.self, true);
  assert.equal(serreroPerplexity.places[0]?.name, "Rénovation Serrero Père et Fils");

  for (const audit of views.values()) {
    for (const engine of audit.engines) {
      for (const question of engine.questions) {
        assert.equal(question.text.length > 0, true, audit.slug);
        const shown = `${question.note ?? ""} ${question.places.map((place) => place.name).join(" ")}`;
        assert.doesNotMatch(shown, /Vous :|absent|Absent/, `${audit.slug} ${engine.id}`);
        if (question.places.length > 0) {
          assert.equal(question.note, null);
          assert.ok(question.places.length <= 3);
        }
      }
    }
  }
});

test("competitors count repeated names from the three questions only", () => {
  const master = view("master-renovation");
  const laque = master.competitors.find((item) => item.name === "Laque & Renov");
  assert.ok(laque);
  assert.equal(laque.count, 11);
  assert.equal(laque.detail, "ChatGPT, Gemini, Perplexity, Claude, meilleur rang 1er");
  assert.equal(
    master.competitors.some((item) => item.name === "Kamy Renov Bat"),
    false,
  );
  assert.match(master.onceLine ?? "", /autres noms une seule fois/);

  const reine = master.competitors.find(
    (item) => item.name === "Plomberie de la Reine",
  );
  assert.ok(reine);
  assert.equal(reine.count, 5);

  const art = view("art-de-la-finition");
  const haussmann = art.competitors.find((item) => item.name === "Haussmann Renov");
  assert.ok(haussmann);
  assert.equal(haussmann.count, 7);
  const france = art.competitors.find((item) => item.name === "France Bâtiment");
  assert.ok(france);
  assert.equal(france.count, 3);
  assert.equal(
    art.competitors.some((item) => item.name === "L'art de la Finition"),
    false,
  );

  const ha = view("ha-services");
  const abatec = ha.competitors.find((item) => item.name === "ABATEC");
  assert.ok(abatec);
  assert.ok(abatec.count >= 2);
  assert.equal(
    ha.competitors.some((item) => item.name === "HA Services"),
    false,
  );

  for (const audit of views.values()) {
    for (const competitor of audit.competitors) {
      assert.ok(competitor.count >= 2, competitor.name);
      assert.equal(
        competitor.name.toLowerCase().includes(audit.name.toLowerCase()),
        false,
      );
    }
  }

  const claudeCore = questionView("master-renovation", "claude", "core");
  assert.deepEqual(
    claudeCore.places.map((place) => place.name),
    ["Envie de salle de bain", "Master Rénovation", "Plomberie de la Reine"],
  );
  assert.equal(claudeCore.places[1]?.self, true);
  assert.equal(questionView("serrero", "claude", "meilleur").places[0]?.self, true);
  assert.equal(questionView("master-renovation", "claude", "third").note?.includes("pas de réponse"), false);
});

test("the public view has no dash punctuation and no essay leftovers", () => {
  const banned = /—|–| -- |caractères|extrait|fin coupée|sources encore/i;
  for (const audit of views.values()) {
    assert.doesNotMatch(JSON.stringify(audit), banned, audit.slug);
    assert.equal(audit.questions.length, 3, audit.slug);
    assert.deepEqual(
      audit.engines.map((engine) => engine.id),
      ["chatgpt", "gemini", "perplexity", "claude"],
    );
  }
  assert.equal(getCompanyRecord("inconnu"), null);
});

test("each audit closes with the recorded steps, then five ways to fix", () => {
  const banned = /—|–| -- |invisible|dépannage|fusion|Jean-Jacques|Lourmel/i;
  const report = fs.readFileSync(
    path.join(process.cwd(), "components/audit-report.tsx"),
    "utf8",
  );
  assert.match(report, /Comment fixer \?/);
  assert.doesNotMatch(report, /Comment les aider/);
  for (const audit of views.values()) {
    assert.ok(audit.help.length >= 10 && audit.help.length <= 11, audit.slug);
    const technical = audit.help.slice(-5);
    assert.equal(technical.length, 5, audit.slug);
    assert.match(technical[0] ?? "", /sans promesse de place sur Google/);
    assert.match(technical[2] ?? "", /Domain Rating/);
    assert.doesNotMatch(technical[2] ?? "", /Domain Rating\s*\d|\bDR\s*\d/i);
    assert.match(technical[3] ?? "", /chatgpt\.com/);
    assert.match(technical[3] ?? "", /gemini\.google\.com/);
    assert.match(technical[3] ?? "", /perplexity\.ai/);
    assert.match(technical[4] ?? "", /Comment nous avez-vous connu/);
    assert.match(technical[4] ?? "", /en option/);
    for (const sentence of audit.help) {
      assert.match(sentence, /vous|votre|Vos/i, `${audit.slug}: ${sentence}`);
      assert.doesNotMatch(sentence, banned, sentence);
      assert.equal(sentence.endsWith("."), true, sentence);
      assert.equal((sentence.match(/\. [A-ZÀ-Ÿ]/g) ?? []).length, 0, sentence);
    }
    for (const engine of audit.engines) {
      if (engine.id !== "claude") continue;
      for (const question of engine.questions) {
        assert.notEqual(question.note, "pas de réponse");
      }
    }
  }

  const master = view("master-renovation").help.join(" ");
  assert.match(master, /robots\.txt/);
  assert.match(master, /Gemini ne vous cite pas/);

  const art = view("art-de-la-finition").help.join(" ");
  assert.match(art, /1er les trois fois sur la salle de bain/);
  assert.match(art, /73 avis/);

  const ha = view("ha-services").help.join(" ");
  assert.match(ha, /4 fois sur 5/);
  assert.match(ha, /vous n’avez pas de rang/);

  const habiteum = view("habiteum").help.join(" ");
  assert.match(habiteum, /10 rue Galilée/);
  assert.match(habiteum, /45 avenue Victor Hugo/);
  assert.match(habiteum, /qui sort en premier/);
  assert.match(habiteum, /une fois sur cinq/);

  const serrero = view("serrero").help.join(" ");
  assert.match(serrero, /Gemini et Perplexity vous placent 1er/);
  assert.match(serrero, /où Gemini ne vous nomme pas/);

  assert.match(
    view("master-renovation").help.at(-4) ?? "",
    /à commencer par renovation-ici\.fr et les pages de Laque & Renov\./,
  );
  assert.match(
    view("art-de-la-finition").help.at(-4) ?? "",
    /à commencer par renovation-ici\.fr\./,
  );
  assert.match(
    view("ha-services").help.at(-4) ?? "",
    /à commencer par renovation-ici\.fr\./,
  );
  assert.match(
    view("habiteum").help.at(-4) ?? "",
    /à commencer par renovation-ici\.fr et meilleursdeparis\.com\./,
  );
  assert.doesNotMatch(view("serrero").help.at(-4) ?? "", /\.(fr|com|ai)\b/);
});
