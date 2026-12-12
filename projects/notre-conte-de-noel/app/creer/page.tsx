import type { Metadata } from "next";
import { permanentRedirect, redirect } from "next/navigation";
import { FunnelWizard } from "@/components/funnel-wizard";
import { shouldRedirectRecipient } from "@/lib/flags";
import { RECIPIENTS, type RecipientId } from "@/lib/funnel";

export const metadata: Metadata = {
  title: "Créer mon film",
  robots: { index: false, follow: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ destinataire?: string; court?: string; bon?: string }>;
}) {
  const params = await searchParams;
  const destinataire = RECIPIENTS.includes(params.destinataire as RecipientId)
    ? (params.destinataire as RecipientId)
    : undefined;
  const short = params.court === "1";
  const bon = params.bon?.trim() || undefined;
  if (destinataire && shouldRedirectRecipient(destinataire)) {
    permanentRedirect("/offrir-a-couple");
  }
  if (destinataire) {
    const q = new URLSearchParams({ destinataire });
    if (short) q.set("court", "1");
    if (bon) q.set("bon", bon);
    redirect(`/questions/${short ? "email" : "occasion"}?${q.toString()}`);
  }
  return <FunnelWizard step="destinataire" initialShort={short} initialVoucher={bon} />;
}
