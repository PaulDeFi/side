import type { Metadata } from "next";
import { RecipientPage } from "@/components/recipient-page";

export const metadata: Metadata = {
  title: "Un conte pour maman",
};

export default function Page() {
  return (
    <RecipientPage
      destinataire="maman"
      copy={{
        title: "Pour maman, un film où elle n'est pas en train de servir",
        eyebrow: "Cadeau pour maman",
        lead: "Cette année, elle a le premier rôle. Vos souvenirs d'enfance, sa voix, le gâteau qu'elle réussit trop bien.",
        onlyYou:
          "Personne en magasin ne sait qu'elle coupe les oranges en quartiers, ni comment elle dit « on va y arriver ». Ces détails tiennent tout le film.",
        questions: [
          "Quel geste d'elle vous reconnaîtriez les yeux fermés ?",
          "Quelle année a tout changé pour vous deux ?",
          "Que doit-elle entendre, une fois, au générique ?",
        ],
        scenes: [
          "Le manteau trop grand qu'elle boutonnait.",
          "La radio dans la cuisine un 24 au matin.",
          "La lettre que vous n'avez jamais envoyée.",
          "Le prénom qu'elle seule a le droit de raccourcir.",
        ],
        howToGive:
          "Envoyez le lien le matin du 24, ou lancez-le après le café. Si papa ou un frère est dans le film, dites-le : on ajoute un personnage.",
        faq: [
          {
            q: "Elle n'aime pas qu'on parle d'elle",
            a: "Le film peut rester très simple : un souvenir, une phrase, son prénom. Pas un discours d'enterrement.",
          },
          {
            q: "Je vis loin",
            a: "Le cadeau est un lien. Ça traverse les kilomètres. La télé suffit.",
          },
          {
            q: "On peut y mettre les petits-enfants ?",
            a: "Oui, avec le consentement des parents si vous envoyez leurs photos.",
          },
          {
            q: "Et si je me trompe de date ?",
            a: "On écrit « un hiver », pas une fausse biographie. Vous relisez le scénario.",
          },
          {
            q: "C'est trop sentimental ?",
            a: "Vous choisissez l'ambiance : tendre, drôle, ou les deux. Le rire a une question dédiée.",
          },
        ],
      }}
    />
  );
}
