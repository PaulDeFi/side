import fs from "node:fs";
import path from "node:path";
import { publicMarkdown, summarize, type AuditSummary } from "./public-audit";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const auditsDir = path.join(process.cwd(), "audits");

export type AuditCard = AuditSummary & {
  slug: string;
};

export function listAudits(): AuditCard[] {
  if (!fs.existsSync(auditsDir)) return [];

  return fs
    .readdirSync(auditsDir)
    .filter((file) => file.endsWith(".md"))
    .map((file) => file.slice(0, -3))
    .filter((slug) => SLUG.test(slug))
    .sort()
    .map((slug) => {
      const source = fs.readFileSync(path.join(auditsDir, `${slug}.md`), "utf8");
      return { slug, ...summarize(source) };
    });
}

export function readPublicAudit(
  slug: string,
): { title: string; markdown: string } | null {
  if (!SLUG.test(slug)) return null;
  const file = path.join(auditsDir, `${slug}.md`);
  if (!fs.existsSync(file)) return null;
  const source = fs.readFileSync(file, "utf8");
  return { title: summarize(source).title, markdown: publicMarkdown(source) };
}
