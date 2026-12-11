import type { Metadata } from "next";
import { LegalPage, Ph } from "@/components/legal-page";
import {
  DELIVERY,
  EXPRESS_WINDOW,
  GUARANTEE,
  ORDER_DEADLINE,
  PHOTO_RETENTION,
  SCENARIO_VALIDATION,
} from "@/lib/brand";
import { COMPANY as C, companyLine } from "@/lib/legal";

export const metadata: Metadata = { title: "Conditions générales de vente" };

export default function Page() {
  return (
    <LegalPage title="Conditions générales de vente">
      <p>
        Vendeur : {companyLine()}, {C.adresse}, SIRET {C.siret}. Ces CGV s'appliquent aux commandes de
        films d'animation personnalisés sur instatech.fr.
      </p>
      <h2>Objet</h2>
      <p>
        Un film d'animation personnalisé (durée 1 min 30, 2 min ou 3 min), livré par lien, à partir des
        souvenirs et photos que vous nous envoyez. Options : chanson, livre PDF, lettre lue, personne
        supplémentaire, express.
      </p>
      <h2>Prix</h2>
      <p>
        Prix TTC affichés en euros ({C.vatIncluded}). Un paiement, pas d'abonnement. Facture sur demande
        à {C.email}. N° TVA : {C.vatNumber}. Régime de TVA : {C.vatRegime}.
      </p>
      <h2>Livraison</h2>
      <p>
        Commande standard avant le {ORDER_DEADLINE.label} 2026 à {ORDER_DEADLINE.timeLabel} (heure de
        Paris) et scénario validé sous {SCENARIO_VALIDATION.label} : film livré {DELIVERY.noonLabel}{" "}
        (midi, heure de Paris). Express ({EXPRESS_WINDOW.hours} h après validation du scénario) :
        seulement les {EXPRESS_WINDOW.fromLabel} et {EXPRESS_WINDOW.toLabel}, selon la capacité. 100 %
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
        Garantie commerciale : {GUARANTEE.label}, {GUARANTEE.afterDays} jours après la livraison, avec{" "}
        {GUARANTEE.retouchLabel}. Formulaire : page Rétractation.
      </p>
      <h2>Photos</h2>
      <p>
        Les photos servent uniquement à produire le conte. Elles sont supprimées {PHOTO_RETENTION.label},
        ou plus tôt sur demande.
      </p>
      <h2>IA et licence</h2>
      <p>
        Film généré par IA, mentionné au générique. Licence d'usage privé et familial. Pas de revente.
        Vous garantissez avoir les droits sur les photos.
      </p>
      <h2>Médiateur</h2>
      <p>
        En cas de litige, vous pouvez recourir au médiateur de la consommation auquel le vendeur
        adhère : <Ph>{C.mediateur}</Ph>. Droit français. Réclamations : {C.email}.
      </p>
    </LegalPage>
  );
}
