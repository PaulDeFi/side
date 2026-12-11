import type { Metadata } from "next";
import { LegalPage, Ph } from "@/components/legal-page";
import { COMPANY as C, companyLine } from "@/lib/legal";
import { RetractForm } from "@/components/retract-form";

export const metadata: Metadata = { title: "Rétractation et réclamation" };

export default function Page() {
  return (
    <LegalPage title="Rétractation et réclamation">
      <p>
        Le droit de rétractation légal ne s'applique pas au film personnalisé une fois la production
        lancée (biens confectionnés selon les spécifications du consommateur / contenu numérique), si
        vous avez coché les cases. La garantie Satisfait ou refait, sinon remboursé, 14 jours après
        livraison, avec 1 retouche gratuite du scénario, reste ouverte.
      </p>
      <p>
        Écrivez à {C.email} ou utilisez le formulaire. Accusé avec date. Vendeur : {companyLine()},{" "}
        {C.adresse}, SIRET {C.siret}.
      </p>
      <p>
        Médiateur de la consommation : <Ph>{C.mediateur}</Ph>.
      </p>
      <RetractForm />
    </LegalPage>
  );
}
