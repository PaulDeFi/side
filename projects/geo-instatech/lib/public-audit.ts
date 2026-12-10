export type AuditSummary = {
  title: string;
  name: string;
  result: string;
};

const INTERNAL_HEADING =
  /^## (?:[78]\.\s|Ce qu['’]il ne faut pas|Message non envoyé)/m;

export function publicMarkdown(source: string): string {
  const cut = source.search(INTERNAL_HEADING);
  const body = cut === -1 ? source : source.slice(0, cut);
  return body.trim();
}

export function summarize(source: string): AuditSummary {
  const title = source.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? "Audit";
  const name = title.split(" — ")[0]?.trim() || title;
  const afterResult = source.split(/^## (?:\d+\. )?Résultat\s*$/m)[1] ?? "";
  const result =
    afterResult
      .split(/^## /m)[0]
      ?.trim()
      .split("\n")
      .find((line) => line.trim().length > 0)
      ?.replaceAll("**", "")
      .replaceAll("`", "")
      .trim() ?? "";

  return { title, name, result };
}
