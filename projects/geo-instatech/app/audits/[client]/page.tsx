import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuditReport } from "@/components/audit-report";
import { getCompanyRecord, listCompanyRecords } from "@/lib/audit-records";
import { buildAuditView } from "@/lib/audit-view";

type AuditPageProps = {
  params: Promise<{ client: string }>;
};

export function generateStaticParams() {
  return listCompanyRecords().map((record) => ({ client: record.slug }));
}

export async function generateMetadata({
  params,
}: AuditPageProps): Promise<Metadata> {
  const { client } = await params;
  const record = getCompanyRecord(client);
  if (!record) return { title: "Page introuvable" };
  return {
    title: record.name,
    robots: { index: false, follow: false },
  };
}

export default async function AuditPage({ params }: AuditPageProps) {
  const { client } = await params;
  const record = getCompanyRecord(client);
  if (!record) notFound();
  return <AuditReport audit={buildAuditView(record)} />;
}
