import type { Metadata } from "next";
import { LegalPage, Ph } from "@/components/legal-page";
import { COMPANY_PLACEHOLDERS as C } from "@/lib/legal";

export const metadata: Metadata = { title: "Conditions générales de vente" };

export default function Page() {
  return (
    <LegalPage title="Conditions générales de vente">
      <p>
        Vendeur : <Ph>{C.denomination}</Ph>. Ces CGV s'appliquent aux commandes de contes animés
        personnalisés sur instatech.fr.
      </p>
      <h2>Objet</h2>
      <p>
        Un film d'animation personnalisé (durée 1 min 30, 2 min ou 3 min), livré par lien, à partir des
        souvenirs et photos que vous nous envoyez. Options : chanson, livre PDF, lettre lue, personne
        supplémentaire, express.
      </p>
      <h2>Prix</h2>
      <p>
        Prix TTC affichés en euros. Un paiement, pas d'abonnement. Pas de prix barré. Facture sur
        demande à {C.email}.
      </p>
      <h2>Livraison</h2>
      <p>
        Commande avant le 21 décembre 2026 23:59 (heure de Paris) et scénario validé sous 12 h : film
        au plus tard le 24 décembre. Express : dans les 3 h après validation, selon la file. 100 %
        numérique. Pas de DVD.
      </p>
      <h2>Droit de rétractation</h2>
      <p>
        Le film est un bien confectionné selon les spécifications du consommateur, et un contenu
        numérique fourni hors support matériel. En cochant les cases avant paiement, vous demandez
        l'exécution immédiate et reconnaissez perdre le droit de rétractation légal une fois le
        contenu entièrement fourni (art. L221-28 3° et 13° du Code de la consommation).
      </p>
      <p>
        Garantie commerciale : Satisfait ou refait, sinon remboursé, 14 jours après la livraison.
        Formulaire : page Rétractation.
      </p>
      <h2>IA et licence</h2>
      <p>
        Film généré par IA, mentionné au générique. Licence d'usage privé et familial. Pas de revente.
        Vous garantissez avoir les droits sur les photos.
      </p>
      <h2>Médiateur</h2>
      <p>
        <Ph>{C.mediateur}</Ph>. Droit français. Réclamations : {C.email}.
      </p>
    </LegalPage>
  );
}
