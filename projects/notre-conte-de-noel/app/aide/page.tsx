import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Aide" };

const FAQ = [
  {
    q: "Combien de temps avant le film ?",
    a: "Le scénario part après le paiement. Vous avez 24 h pour le valider (1 retouche gratuite). Un humain relit le film. Commande standard avant le 21 décembre 23 h 59 : livraison avant midi le 24.",
  },
  {
    q: "Mon film n'est pas arrivé",
    a: "Écrivez à paul@instatech.fr avec le numéro de commande. On regarde la file avant de répondre autre chose.",
  },
  {
    q: "Je me suis trompé d'e-mail",
    a: "Même adresse, on déplace le lien. Sans le numéro de commande, c'est plus long.",
  },
  {
    q: "Commande après le 21 décembre",
    a: "L'Express (3 h après validation) n'est ouvert que les 22 et 23 décembre, selon la capacité. Sinon remboursement ou avoir. La livraison garantie avant midi le 24 vaut pour les commandes standard closes le 21 à 23 h 59.",
  },
  {
    q: "Les figures ne me plaisent pas",
    a: "1 retouche gratuite du scénario, avant le tournage. Si un trait de figure cloche, dites-le à ce moment-là : on le reprend dans la même retouche.",
  },
  {
    q: "Livraison",
    a: "Lien + téléchargement. Télé ou navigateur. Pas de DVD.",
  },
  {
    q: "Comment offrir sans spoiler",
    a: "Gardez le lien. Quiconque le possède peut regarder.",
  },
  {
    q: "Paiement",
    a: "Une fois, pas d'abonnement. Stripe (carte, Apple Pay, Google Pay selon le compte). Facture sur demande.",
  },
  {
    q: "Rétractation",
    a: "Film personnalisé : le droit légal cède si vous cochez les cases. Garantie commerciale 14 jours après livraison. Page Rétractation.",
  },
  {
    q: "Photos",
    a: "Uniquement pour produire. Effacées 30 jours après livraison, ou sur demande. Enfant : autorité parentale.",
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
