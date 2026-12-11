import type { Metadata } from "next";
import { RecipientPage } from "@/components/recipient-page";

export const metadata: Metadata = {
  title: "Un film pour deux",
};

export default function Page() {
  return (
    <RecipientPage
      destinataire="partenaire"
      copy={{
        title: "Cette année, votre histoire à l'écran",
        eyebrow: "Cadeau pour un couple",
        lead: "Pas un bijou qu'on range. Un film d'animation avec vos prénoms, le jour où vous vous êtes rencontrés, et ce qui vous fait encore rire. Scénario à relire sous 24 h, film livré avant midi le 24 décembre.",
        onlyYou:
          "Personne d'autre n'a le souvenir du train manqué, de la cuisine trop petite, du chien au milieu du lit. C'est ça, le scénario.",
        questions: [
          "Où vous êtes-vous croisés la première fois ?",
          "Quelle phrase revient trop souvent à table ?",
          "Qu'est-ce qu'il ou elle doit ressentir pendant le générique ?",
        ],
        scenes: [
          "La première fois que vous avez dit « chez nous ».",
          "La baguette trop croquante d'un 24 décembre.",
          "Le surnom que personne d'autre n'a le droit d'utiliser.",
          "La ville où tout a commencé — Paris, Lyon, ou un parking de supermarché.",
        ],
        howToGive:
          "Vous recevez un lien. Vous le posez dans un message, ou vous lancez le film sur la télé après le dessert. Quiconque a le lien peut regarder : gardez-le pour la famille.",
        faq: [
          {
            q: "Faut-il que l'autre ne sache rien ?",
            a: "Non. Certains regardent le film ensemble en le fabriquant. D'autres gardent le lien pour le 24. Les deux marchent.",
          },
          {
            q: "Et si je ne me souviens plus des dates ?",
            a: "Une impression suffit. « Un hiver à Bordeaux » est déjà une scène. Nous n'avons pas besoin d'un CV.",
          },
          {
            q: "Les figures vont-elles nous ressembler ?",
            a: "Elles s'inspirent de la photo ou de vos descriptions. Ce n'est pas un portrait photo. Si le trait cloche, dites-le dans la retouche gratuite du scénario, avant le tournage.",
          },
          {
            q: "On peut y mettre le chien ?",
            a: "Oui. Un animal compte comme un personnage. Au-delà de deux personnes, une petite ligne s'ajoute.",
          },
          {
            q: "C'est trop tard après le 21 décembre ?",
            a: "La commande standard se clôt le 21 décembre à 23 h 59. Livraison garantie avant midi le 24. Les 22 et 23 : Express (3 h) seulement, selon la capacité.",
          },
        ],
      }}
    />
  );
}
