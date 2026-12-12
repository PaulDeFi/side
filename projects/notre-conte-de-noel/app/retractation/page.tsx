import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { COMPANY as C, companyLine } from "@/lib/legal";
import { RetractForm } from "@/components/retract-form";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Rétractation et réclamation",
  description: "Droit de rétractation et réclamation pour Notre Conte de Noël.",
  path: "/retractation",
});

export default function Page() {
  return (
    <LegalPage title="Rétractation et réclamation">
      <p>
        Le droit de rétractation légal ne s'applique pas au film personnalisé une fois la production
        lancée (biens confectionnés selon les spécifications du consommateur / contenu numérique), si
        vous avez coché les cases. La garantie Satisfait ou refait, sinon remboursé, 14 jours après
        livraison, avec 1 retouche incluse, reste ouverte.
      </p>
      <p>
        Écrivez à {C.email} ou utilisez le formulaire. Accusé avec date. Vendeur : {companyLine()},{" "}
        {C.adresse}, SIRET {C.siret}.
      </p>
      <p>
        {C.mediateur}.
      </p>
      <RetractForm />
    </LegalPage>
  );
}
