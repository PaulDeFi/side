import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FunnelWizard } from "@/components/funnel-wizard";
import { FUNNEL_STEPS, type FunnelStep } from "@/lib/funnel";

export const metadata: Metadata = {
  title: "Votre histoire",
  robots: { index: false, follow: false },
};

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!FUNNEL_STEPS.includes(slug as FunnelStep) || slug === "destinataire") notFound();
  return <FunnelWizard step={slug as FunnelStep} />;
}
