import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { PHOTO_RETENTION } from "@/lib/brand";
import { showAllRecipients } from "@/lib/flags";
import { COMPANY as C, companyLine } from "@/lib/legal";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Politique de confidentialité",
  description: "Traitement des données personnelles pour Notre Conte de Noël.",
  path: "/confidentialite",
});

export default function Page() {
  return (
    <LegalPage title="Politique de confidentialité">
      <p>
        Responsable de traitement : {companyLine()}, {C.adresse}. Contact RGPD : {C.dpo}.
      </p>
      <h2>Données</h2>
      <p>
        Prénoms, souvenirs, e-mail, paiement (via Stripe), UTM publicitaires, et photos si vous en
        envoyez. Base : exécution du contrat. Marketing : consentement.
      </p>
      <h2>Photos{showAllRecipients() ? " et enfants" : ""}</h2>
      <p>
        Les photos servent uniquement à dessiner les figures. Elles ne sont pas publiées. Durée de
        conservation : 30 jours après livraison ({PHOTO_RETENTION.label}), puis suppression, ou plus tôt sur demande.
        Une photo envoyée pour un aperçu, sans commande, est effacée automatiquement au bout de 7 jours.
        {showAllRecipients()
          ? " Pour un mineur, le titulaire de l'autorité parentale doit consentir. Pas d'inscription directe des moins de 15 ans."
          : ""}
      </p>
      <h2>Sous-traitants</h2>
      <p>
        Vercel (hébergement), Supabase (base, région UE si configurée), Stripe (paiement), Resend
        (e-mails), Meta (pixel/CAPI si vous acceptez les cookies), fal.ai / Alibaba / Google /
        ElevenLabs pour l'image, la vidéo, la voix et la musique. Certains sont hors Union européenne
        (États-Unis, Singapour, Chine).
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
