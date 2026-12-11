import type { Metadata } from "next";
import { FunnelWizard } from "@/components/funnel-wizard";
import { RECIPIENTS, type RecipientId } from "@/lib/funnel";

export const metadata: Metadata = {
  title: "Créer le conte",
  robots: { index: false, follow: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ destinataire?: string }>;
}) {
  const params = await searchParams;
  const destinataire = RECIPIENTS.includes(params.destinataire as RecipientId)
    ? (params.destinataire as RecipientId)
    : undefined;
  return <FunnelWizard step="destinataire" initialRecipient={destinataire} />;
}
