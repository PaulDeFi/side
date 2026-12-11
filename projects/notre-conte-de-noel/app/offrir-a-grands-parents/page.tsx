import type { Metadata } from "next";
import { RecipientPage } from "@/components/recipient-page";

export const metadata: Metadata = {
  title: "Un conte pour les grands-parents",
};

export default function Page() {
  return (
    <RecipientPage
      destinataire="grands-parents"
      copy={{
        title: "Mamie, papi : vous êtes les héros",
        eyebrow: "Cadeau pour les grands-parents",
        lead: "Un film qu'on lance sur la télé du salon, avec leurs prénoms au générique, et les petits-enfants en figurants s'ils le souhaitent.",
        onlyYou:
          "Le jardin, le tiroir à billes, la tarte trop cuite. Ce n'est pas « un cadeau pour seniors ». C'est leur maison, dessinée.",
        questions: [
          "Comment les petits-enfants les appellent-ils vraiment ?",
          "Quel objet de la maison doit apparaître ?",
          "Quelle phrase de papi ou mamie revient toujours ?",
        ],
        scenes: [
          "Le fauteuil près de la fenêtre.",
          "Le chemin du marché le 24 au matin.",
          "La boîte à photos trop pleine.",
          "Le chien qui a connu trois Noëls.",
        ],
        howToGive:
          "Le plus simple : vous venez avec le téléphone, vous branchez la télé, vous ne dites rien. Le titre suffit. AirPlay ou le navigateur, pas de DVD.",
        faq: [
          {
            q: "Ils n'aiment pas « l'intelligence artificielle »",
            a: "Le film le dit au générique, clairement. Ce n'est pas un secret. C'est un conte dessiné, relu par un humain.",
          },
          {
            q: "Et s'ils n'aiment pas leurs figures ?",
            a: "1 retouche gratuite du scénario avant le tournage : un trait qui cloche se reprend à ce moment-là. On ne livre pas un portrait qui blesse.",
          },
          {
            q: "Je ne connais pas toute leur histoire",
            a: "Demandez un souvenir à un oncle, ou écrivez ce que vous avez vécu chez eux. Ça suffit.",
          },
          {
            q: "Ils n'ont pas Internet",
            a: "Téléchargez le fichier avant d'y aller, et lancez-le depuis votre téléphone.",
          },
          {
            q: "On peut offrir à deux, mamie et papi ?",
            a: "Oui. Deux personnages sont inclus. Les petits-enfants en plus : une ligne sur la commande.",
          },
        ],
      }}
    />
  );
}
