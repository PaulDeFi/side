import type { Metadata } from "next";
import Link from "next/link";
import { PHOTO_RETENTION } from "@/lib/brand";
import { showAllRecipients } from "@/lib/flags";
import { nbspFr } from "@/lib/nbsp";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Aide",
  description: "Questions sur la commande, le film, le paiement et la rétractation.",
  path: "/aide",
});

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
    q: "Commandes closes pour Noël",
    a: "À partir du 22 décembre, 00 h 00, nous ne prenons plus de commande pour Noël. Écrivez à paul@instatech.fr.",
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
    a: `Nous les utilisons uniquement pour créer les personnages. Nous les effaçons ${PHOTO_RETENTION.label}, ou plus tôt si vous le demandez. Une photo envoyée pour un aperçu, sans commande, est effacée automatiquement au bout de ${PHOTO_RETENTION.previewDays} jours.${showAllRecipients() ? " Enfant : vous confirmez l'autorité parentale." : ""}`,
  },
];

export default function Page() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-serif text-4xl">Questions</h1>
      <dl className="mt-8 space-y-4">
        {FAQ.map((item) => (
          <div key={item.q} className="rounded-3xl border border-border bg-card p-4">
            <dt className="font-medium">{nbspFr(item.q)}</dt>
            <dd className="mt-2 text-sm text-muted-foreground">{nbspFr(item.a)}</dd>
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
