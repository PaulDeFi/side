import type { Metadata } from "next";
import { HomePage } from "@/components/home-page";
import { listCompanyRecords } from "@/lib/audit-records";

export const metadata: Metadata = {
  title: "Votre entreprise sur Google et dans les réponses",
  description: "On mesure les questions, puis on publie les pages qui y répondent.",
};

export default function Page() {
  const sites = listCompanyRecords().map((record) => ({
    slug: record.slug,
    site: record.site,
  }));

  return (
    <div className="home-wash min-h-screen">
      <HomePage sites={sites} />
    </div>
  );
}
