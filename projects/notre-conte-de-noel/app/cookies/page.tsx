import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Cookies",
  description: "Cookies utilisés sur Notre Conte de Noël.",
  path: "/cookies",
});

export default function Page() {
  return (
    <LegalPage title="Cookies">
      <p>
        Le site fonctionne sans cookie publicitaire. Si vous cliquez « Tout accepter », nous déposons
        le pixel Meta et, le cas échéant, des mesures d'audience. Vous pouvez refuser.
      </p>
      <h2>Essentiels</h2>
      <p>Session d'administration, mémorisation de votre choix cookies. Pas de publicité.</p>
      <h2>Mesure et pubs (consentement)</h2>
      <p>
        Pixel Meta et Conversions API (événement Purchase, e-mail haché). Les UTM de la commande
        servent à relier une pub à un achat, côté site.
      </p>
      <p>Vous pouvez changer d'avis en vidant le stockage local du navigateur.</p>
    </LegalPage>
  );
}
