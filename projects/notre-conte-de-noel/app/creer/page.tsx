import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FunnelWizard } from "@/components/funnel-wizard";
import { RECIPIENTS, type RecipientId } from "@/lib/funnel";

export const metadata: Metadata = {
  title: "Créer le conte",
  robots: { index: false, follow: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ destinataire?: string; court?: string }>;
}) {
  const params = await searchParams;
  const destinataire = RECIPIENTS.includes(params.destinataire as RecipientId)
    ? (params.destinataire as RecipientId)
    : undefined;
  const short = params.court === "1";
  if (destinataire) {
    const q = new URLSearchParams({ destinataire });
    if (short) q.set("court", "1");
    redirect(`/questions/${short ? "email" : "occasion"}?${q.toString()}`);
  }
  return <FunnelWizard step="destinataire" initialShort={short} />;
}
