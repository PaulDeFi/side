import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { publicMarkdown, summarize } from "./public-audit.ts";

const sample = `# Habiteum — audit

## 2. Résultat

Cité une fois.

## 6. Plan d’action

1. Une page.

## 7. Ce qu’il ne faut pas lui dire

- Qu’il est invisible.

## 8. Message non envoyé

Bonjour,
`;

test("public markdown stops before the working notes", () => {
  const page = publicMarkdown(sample);
  assert.match(page, /Plan d’action/);
  assert.doesNotMatch(page, /ne faut pas/);
  assert.doesNotMatch(page, /Message non envoyé/);
  assert.doesNotMatch(page, /invisible/);
});

test("summary reads the title and the result line", () => {
  assert.deepEqual(summarize(sample), {
    title: "Habiteum — audit",
    name: "Habiteum",
    result: "Cité une fois.",
  });
});

test("each audit file keeps a result and drops the working notes", () => {
  const dir = path.join(process.cwd(), "audits");
  const files = fs.readdirSync(dir).filter((file) => file.endsWith(".md"));
  assert.ok(files.length > 0);

  for (const file of files) {
    const source = fs.readFileSync(path.join(dir, file), "utf8");
    const page = publicMarkdown(source);
    assert.doesNotMatch(page, /Ce qu['’]il ne faut pas lui dire/, file);
    assert.doesNotMatch(page, /Message non envoyé/, file);
    assert.doesNotMatch(page, /Brouillon de mail/, file);
    const summary = summarize(source);
    assert.ok(summary.result.length > 0, file);
    assert.doesNotMatch(summary.result, /\*\*/, file);
  }
});
