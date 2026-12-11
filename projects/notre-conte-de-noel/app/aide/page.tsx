import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Aide" };

const FAQ = [
  {
    q: "Combien de temps avant le film ?",
    a: "Nous envoyons le scénario après votre paiement. Vous avez 24 h pour le valider (1 retouche gratuite). Un humain relit le film. Vous commandez en standard avant le 21 décembre 23 h 59 : nous livrons avant midi le 24.",
  },
  {
    q: "Mon film n'est pas arrivé",
    a: "Écrivez à paul@instatech.fr avec le numéro de commande. Nous regardons la file avant de répondre autre chose.",
  },
  {
    q: "Je me suis trompé d'e-mail",
    a: "Écrivez à la même adresse, nous déplaçons le lien. Sans le numéro de commande, c'est plus long.",
  },
  {
    q: "Commande après le 21 décembre",
    a: "Nous n'ouvrons l'Express (3 h après validation) que les 22 et 23 décembre, selon la capacité. Sinon nous remboursons ou nous envoyons un avoir. Nous garantissons midi le 24 pour les commandes standard closes le 21 à 23 h 59.",
  },
  {
    q: "Les personnages ne me plaisent pas",
    a: "1 retouche gratuite du scénario, avant le tournage. Si un trait de personnage cloche, dites-le à ce moment-là : nous le reprenons dans la même retouche.",
  },
  {
    q: "Livraison",
    a: "Nous envoyons un lien. Vous regardez sur la télé ou le navigateur. Pas de DVD.",
  },
  {
    q: "Comment offrir sans spoiler",
    a: "Gardez le lien. Quiconque le possède peut regarder.",
  },
  {
    q: "Paiement",
    a: "Vous payez une fois, pas d'abonnement. Stripe (carte, Apple Pay, Google Pay selon le compte). Facture sur demande.",
  },
  {
    q: "Rétractation",
    a: "Vous personnalisez le film : vous perdez le droit légal si vous cochez les cases. Garantie commerciale 14 jours après livraison. Page Rétractation.",
  },
  {
    q: "Photos",
    a: "Nous les utilisons uniquement pour créer les personnages. Nous les effaçons 30 jours après livraison, ou plus tôt si vous le demandez. Enfant : vous confirmez l'autorité parentale.",
  },
];

export default function Page() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-serif text-4xl">Questions</h1>
      <dl className="mt-8 space-y-4">
        {FAQ.map((item) => (
          <div key={item.q} className="rounded-3xl border border-border bg-card p-4">
            <dt className="font-medium">{item.q}</dt>
            <dd className="mt-2 text-sm text-muted-foreground">{item.a}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 text-sm">
        Contact :{" "}
        <a className="inline-flex min-h-12 items-center underline" href="mailto:paul@instatech.fr">
          paul@instatech.fr
        </a>{" "}
        ·{" "}
        <Link className="inline-flex min-h-[44px] items-center underline" href="/retractation">
          Rétractation
        </Link>
      </p>
    </main>
  );
}
