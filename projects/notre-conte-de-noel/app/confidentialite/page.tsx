import type { Metadata } from "next";
import { LegalPage, Ph } from "@/components/legal-page";
import { COMPANY_PLACEHOLDERS as C } from "@/lib/legal";

export const metadata: Metadata = { title: "Politique de confidentialité" };

export default function Page() {
  return (
    <LegalPage title="Politique de confidentialité">
      <p>
        Responsable de traitement : <Ph>{C.denomination}</Ph>, contact RGPD <Ph>{C.dpo}</Ph> ou {C.email}.
      </p>
      <h2>Données</h2>
      <p>
        Prénoms, souvenirs, e-mail, paiement (via Stripe), UTM publicitaires, et photos si vous en
        envoyez. Base : exécution du contrat. Marketing : consentement.
      </p>
      <h2>Photos et enfants</h2>
      <p>
        Les photos servent uniquement à dessiner les figures. Elles ne sont pas publiées. Durée de
        conservation : 30 jours après livraison, puis suppression, ou plus tôt sur demande. Pour un mineur, le titulaire
        de l'autorité parentale doit consentir. Pas d'inscription directe des moins de 15 ans.
      </p>
      <h2>Sous-traitants</h2>
      <p>
        Vercel (hébergement), Supabase (base, région UE si configurée), Stripe (paiement), Resend
        (e-mails), Meta (pixel/CAPI si vous acceptez les cookies), fal.ai / Alibaba / Google /
        ElevenLabs pour l'image, la vidéo, la voix et la musique. Certains sont hors Union européenne
        (États-Unis, Singapour, Chine). Clauses types et DPA à conclure avant l'ouverture des
        paiements.
      </p>
      <h2>IA</h2>
      <p>Film généré par IA. Transparence au générique et sur la page de visionnage.</p>
      <h2>Vos droits</h2>
      <p>
        Accès, rectification, effacement, opposition, portabilité : {C.email}. Réponse sous un mois.
        CNIL si besoin.
      </p>
    </LegalPage>
  );
}
