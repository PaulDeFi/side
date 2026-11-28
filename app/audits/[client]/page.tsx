import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuditDocument } from "@/components/audit-document";
import { listAudits, readPublicAudit } from "@/lib/audits";

type AuditPageProps = {
  params: Promise<{ client: string }>;
};

export function generateStaticParams() {
  return listAudits().map((audit) => ({ client: audit.slug }));
}

export async function generateMetadata({
  params,
}: AuditPageProps): Promise<Metadata> {
  const { client } = await params;
  const audit = readPublicAudit(client);
  if (!audit) return { title: "Page introuvable — Paul Laulan" };
  return {
    title: `${audit.title} — Paul Laulan`,
    robots: { index: false, follow: false },
  };
}

export default async function AuditPage({ params }: AuditPageProps) {
  const { client } = await params;
  const audit = readPublicAudit(client);
  if (!audit) notFound();
  return <AuditDocument markdown={audit.markdown} />;
}
