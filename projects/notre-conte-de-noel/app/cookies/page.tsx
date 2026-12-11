import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = { title: "Cookies" };

export default function Page() {
  return (
    <LegalPage title="Cookies">
      <p>
        Le site fonctionne sans cookie publicitaire. Si vous cliquez « Tout accepter », nous déposons
        le pixel Meta et, le cas échéant, des mesures d'audience. « Tout refuser » a le même poids
        visuel que « Tout accepter ».
      </p>
      <h2>Essentiels</h2>
      <p>Session d'administration, mémorisation de votre choix cookies. Pas de publicité.</p>
      <h2>Mesure et pubs (consentement)</h2>
      <p>
        Pixel Meta et Conversions API (événement Purchase, e-mail haché). UTM stockés avec la commande
        pour calculer un ROAS hors Meta, qui sous-compte.
      </p>
      <p>Vous pouvez changer d'avis en vidant le stockage local du navigateur.</p>
    </LegalPage>
  );
}
