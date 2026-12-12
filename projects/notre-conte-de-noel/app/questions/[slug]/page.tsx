import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { FunnelWizard } from "@/components/funnel-wizard";
import { shouldRedirectRecipient } from "@/lib/flags";
import { FUNNEL_STEPS, RECIPIENTS, type FunnelStep, type RecipientId } from "@/lib/funnel";

export const metadata: Metadata = {
  title: "Votre histoire",
  robots: { index: false, follow: false },
};

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ destinataire?: string; court?: string; bon?: string }>;
}) {
  const { slug } = await params;
  if (!FUNNEL_STEPS.includes(slug as FunnelStep) || slug === "destinataire") notFound();
  const query = await searchParams;
  const destinataire = RECIPIENTS.includes(query.destinataire as RecipientId)
    ? (query.destinataire as RecipientId)
    : undefined;
  if (shouldRedirectRecipient(destinataire)) {
    permanentRedirect("/offrir-a-couple");
  }
  return (
    <FunnelWizard
      step={slug as FunnelStep}
      initialRecipient={destinataire}
      initialShort={query.court === "1"}
      initialVoucher={query.bon?.trim() || undefined}
    />
  );
}
