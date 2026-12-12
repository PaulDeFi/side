import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { COMPANY as C, companyLine } from "@/lib/legal";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Mentions légales",
  description: "Éditeur, hébergeur et mentions légales de Notre Conte de Noël.",
  path: "/mentions-legales",
});

export default function Page() {
  return (
    <LegalPage title="Mentions légales">
      <p>
        Éditeur et vendeur : {companyLine()}.
      </p>
      <p>
        Adresse : {C.adresse}. SIRET : {C.siret}. TVA intracommunautaire : {C.vatNumber}. Régime de TVA :{" "}
        {C.vatRegime}. Prix TTC, {C.vatIncluded}.
      </p>
      <p>
        Directeur de la publication : {C.publication}. Contact : {C.email}.
      </p>
      <p>Hébergeur : {C.host}.</p>
      <p>
        Les films sont un contenu numérique généré par IA, relus par un humain avant envoi. Usage privé.
      </p>
    </LegalPage>
  );
}
