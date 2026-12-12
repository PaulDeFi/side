import type { Metadata } from "next";
import { RecipientPage } from "@/components/recipient-page";

export const metadata: Metadata = {
  title: "Un conte pour un enfant",
};

export default function Page() {
  return (
    <RecipientPage
      destinataire="enfants"
      copy={{
        title: "Votre enfant devient le héros du réveillon",
        eyebrow: "Cadeau pour un enfant",
        lead: "Nous mettons son prénom dans le titre. Le doudou joue un rôle. Pas une pub. Vous le lancez en pyjama.",
        onlyYou:
          "Vous savez comment l'enfant dit « Père Noël ». Vous savez quel gâteau l'enfant vole. C'est le matériau du film — pas une histoire générique de lutins.",
        questions: [
          "Comment l'enfant appelle-t-il le 24 décembre ?",
          "Quel objet ne quitte pas son sac ?",
          "Quelle phrase doit entendre l'enfant à la fin ?",
        ],
        scenes: [
          "Les chaussons trop grands dans le couloir.",
          "La fenêtre où l'on guette les lumières.",
          "Le doudou qui voyage plus que tout le monde.",
          "La voix de mamie au téléphone.",
        ],
        howToGive:
          "Le lien s'ouvre sur un téléphone ou une télé. Pas de DVD. Vous êtes le parent ou le tuteur, ou vous avez son autorisation : c'est une case obligatoire, les photos d'enfants ne se traitent pas à la légère.",
        faq: [
          {
            q: "Les photos d'enfants, vous les gardez ?",
            a: "Non, pas pour toujours. Nous les utilisons pour dessiner, puis nous les effaçons au plus tard 30 jours après la livraison, ou plus tôt si vous le demandez.",
          },
          {
            q: "L'enfant peut-il commander tout seul ?",
            a: "Non. L'achat est réservé à un adulte. Pour un mineur, le consentement du tuteur est demandé.",
          },
          {
            q: "Le film fait-il peur ?",
            a: "Non. Ambiance conte : tendre, drôle ou petite aventure. Pas d'horreur, pas de cauchemar.",
          },
          {
            q: "Et s'il ne se reconnaît pas ?",
            a: "Vous relisez le scénario avant le tournage. 1 retouche gratuite : un trait de figure qui cloche se reprend à ce moment-là.",
          },
          {
            q: "Je n'ai pas de belle photo",
            a: "Une photo nette du visage, même de loin, suffit. Sinon, décrivez les cheveux et les yeux.",
          },
        ],
      }}
    />
  );
}
