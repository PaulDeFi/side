import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Aide" };

const FAQ = [
  {
    q: "Combien de temps avant le film ?",
    a: "Vous recevez votre film sous 24 h. Une retouche incluse. Un humain relit le film. Commandez avant le 21 décembre, 23 h 59, à temps pour Noël.",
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
    a: "Après le 21 décembre, 23 h 59, nous ne prenons plus de commande standard. Écrivez à paul@instatech.fr.",
  },
  {
    q: "Les personnages ne me plaisent pas",
    a: "Une retouche incluse. Si un trait de personnage cloche, dites-le : nous le reprenons dans cette retouche.",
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
