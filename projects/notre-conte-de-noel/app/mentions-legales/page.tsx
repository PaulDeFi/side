import type { Metadata } from "next";
import { LegalPage, Ph } from "@/components/legal-page";
import { COMPANY_PLACEHOLDERS as C } from "@/lib/legal";

export const metadata: Metadata = { title: "Mentions légales" };

export default function Page() {
  return (
    <LegalPage title="Mentions légales">
      <p>
        Éditeur : <Ph>{C.denomination}</Ph>, <Ph>{C.forme}</Ph>, <Ph>{C.capital}</Ph>.
      </p>
      <p>
        Siège : <Ph>{C.adresse}</Ph>. SIRET : <Ph>{C.siret}</Ph> ({`[À COMPLÉTER : SIRET]`}). RCS <Ph>{C.rcs}</Ph>. TVA : <Ph>{C.tva}</Ph>.
      </p>
      <p>
        Directeur de la publication : {C.publication}. Contact : {C.email} · <Ph>{C.phone}</Ph>.
      </p>
      <p>Hébergeur : {C.host}.</p>
      <p>
        Les films sont un contenu numérique généré par IA, relus par un humain avant envoi. Usage privé.
      </p>
    </LegalPage>
  );
}
