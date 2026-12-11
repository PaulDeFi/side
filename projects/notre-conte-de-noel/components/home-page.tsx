import Link from "next/link";
import { CtaButton } from "@/components/cta-button";
import { HeroDemo } from "@/components/hero-demo";
import { PhotoTo3d } from "@/components/photo-to-3d";
import { PricingGrid } from "@/components/pricing-grid";
import { DELIVERY, GUARANTEE, ORDER_DEADLINE, SCENARIO_VALIDATION } from "@/lib/brand";
import { RECIPIENT_CHOICES, RECIPIENT_LABELS } from "@/lib/funnel";

const STEPS = [
  {
    n: "1",
    title: "Vous racontez le début",
    text: "Vous donnez les prénoms, comment vous vous êtes croisés, ce qui doit absolument être à l'écran. Une question à la fois.",
  },
  {
    n: "2",
    title: "Vous envoyez des photos, nous créons les personnages",
    text: "Nous modelons des figures 3D d'après ce que vous envoyez. Nous gardons la photo privée, puis nous l'effaçons.",
  },
  {
    n: "3",
    title: "Vous voyez l'affiche tout de suite",
    text: "Vous voyez le titre et vos prénoms avant de payer. Nous tournons le film seulement après votre commande.",
  },
  {
    n: "4",
    title: "Vous relisez, nous livrons pour le 24",
    text: `Vous relisez le scénario sous ${SCENARIO_VALIDATION.label}. Une retouche gratuite. Un humain relit le film. Vous commandez avant le ${ORDER_DEADLINE.label} ${ORDER_DEADLINE.timeLabel} : nous livrons ${DELIVERY.noonLabel}.`,
  },
];

const FAQ = [
  {
    q: "Vous livrez un vrai film, ou un diaporama ?",
    a: "Nous tournons un court-métrage d'animation 3D, avec une narratrice, vos prénoms et vos souvenirs. Pas un montage de photos.",
  },
  {
    q: "Quand recevez-vous le film ?",
    a: `Nous envoyons le scénario après votre paiement. Vous avez ${SCENARIO_VALIDATION.label} pour le valider. Vous commandez en standard avant le ${ORDER_DEADLINE.label} ${ORDER_DEADLINE.timeLabel} : nous livrons ${DELIVERY.noonLabel}.`,
  },
  {
    q: "Et si le film ne vous plaît pas ?",
    a: `${GUARANTEE.label}, ${GUARANTEE.afterDays} jours après la livraison, avec ${GUARANTEE.retouchLabel}.`,
  },
  {
    q: "Où vont vos photos ?",
    a: "Nous les utilisons uniquement pour créer les personnages. Nous les effaçons 30 jours après la livraison, ou plus tôt si vous le demandez. Pour un enfant, vous confirmez l'autorité parentale.",
  },
];

export function HomePage() {
  return (
    <main>
      <section className="hero-sky text-primary-foreground">
        <div className="mx-auto max-w-5xl px-4 pb-24 pt-4 sm:pb-16 sm:pt-8">
          <HeroDemo large onDark autoPlay />
          <h1 className="mt-4 font-serif text-[1.7rem] font-extrabold leading-[1.05] tracking-tight sm:mt-6 sm:text-6xl">
            Votre film de Noël.
            <span className="block">Vous, à l'écran.</span>
          </h1>
          <ul className="mt-3 space-y-1 text-sm text-primary-foreground/90 sm:text-base">
            <li>Vous voyez l'affiche tout de suite. Sans carte bancaire.</li>
            <li>
              Vous commandez jusqu'au {ORDER_DEADLINE.label}. Nous livrons {DELIVERY.noonLabel}.
            </li>
          </ul>
          <div className="mt-4 sm:mt-6">
            <CtaButton light>Créer mon film</CtaButton>
          </div>
          <p className="mt-3 text-xs text-primary-foreground/70 sm:text-sm">
            Nous livrons les premiers films pour le réveillon 2026. Nous n'affichons aucun avis tant qu'aucun
            client n'a reçu le sien. Pas de compteur inventé.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14" id="destinataires" data-testid="home-recipients">
        <h2 className="font-serif text-3xl font-extrabold tracking-tight sm:text-4xl">Vous offrez le film à qui ?</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Choisissez. Nous adaptons le questionnaire : couple, enfant, parents, amis.
        </p>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {RECIPIENT_CHOICES.map((id) => (
            <Link
              key={id}
              href={`/creer?destinataire=${id}`}
              data-testid={`recipient-card-${id}`}
              className="inline-flex min-h-[72px] items-center justify-center rounded-[28px] border border-border bg-card px-3 py-4 text-center font-serif text-lg font-extrabold tracking-tight hover:border-primary"
            >
              {RECIPIENT_LABELS[id]}
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-card py-14" id="etapes">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="font-serif text-3xl font-extrabold tracking-tight sm:text-4xl">
            Vous racontez, nous créons le film
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2">
            {STEPS.map((step) => (
              <li key={step.n} className="rounded-[28px] border border-border bg-background p-5">
                <p className="font-serif text-4xl font-extrabold text-primary">{step.n}</p>
                <h3 className="mt-2 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14" id="personnages">
        <h2 className="font-serif text-3xl font-extrabold tracking-tight sm:text-4xl">
          Vous envoyez une photo, nous modelons le personnage
        </h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Nous faisons un vrai film d'animation, façon grand écran. Vous envoyez des photos, nous
          modelons les personnages en 3D. Pas un diaporama. Voici le style — pas encore un film client.
        </p>
        <div className="mt-8">
          <PhotoTo3d />
        </div>
      </section>

      <section className="bg-card py-14" id="exemple">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="font-serif text-3xl font-extrabold tracking-tight sm:text-4xl">Nous montrons le ton du film</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Nous avons généré un extrait pour la lumière, la neige, la voix. Tant qu'aucun client n'a reçu le
            sien, nous ne prétendons pas le contraire.
          </p>
          <div className="mt-8">
            <HeroDemo large autoPlay={false} testId="sample-video" soundTestId="sample-sound" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14" id="prix">
        <h2 className="font-serif text-3xl font-extrabold tracking-tight sm:text-4xl">Vous payez une fois, pas d'abonnement</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Trois durées, prix TTC. Nous n'avons pas vendu plus cher les trente jours précédents.
        </p>
        <div className="mt-8">
          <PricingGrid />
        </div>
      </section>

      <section className="bg-primary py-14 text-primary-foreground" id="delai">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="font-serif text-3xl font-extrabold tracking-tight sm:text-4xl">Nous livrons pour le 24</h2>
          <p className="mt-3 max-w-2xl text-primary-foreground/90">
            {ORDER_DEADLINE.banner} Vous validez le scénario, nous envoyons le film. Nous n'ouvrons l'Express
            (3 h) que les 22 et 23 décembre, selon la capacité.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14" id="faq">
        <h2 className="font-serif text-3xl font-extrabold tracking-tight sm:text-4xl">Vos questions</h2>
        <dl className="mt-8 space-y-3">
          {FAQ.map((item) => (
            <div key={item.q} className="rounded-[28px] border border-border bg-card p-5">
              <dt className="font-semibold">{item.q}</dt>
              <dd className="mt-2 text-sm text-muted-foreground">{item.a}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm">
          <Link className="inline-flex min-h-[44px] items-center underline" href="/aide">
            Lire toutes les questions
          </Link>
        </p>
      </section>

      <section className="bg-card py-14">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="font-serif text-3xl font-extrabold tracking-tight sm:text-4xl">Si le film vous déçoit</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            {GUARANTEE.label}, {GUARANTEE.afterDays} jours après la livraison, avec {GUARANTEE.retouchLabel}.
            Vous personnalisez nettement le film : vous perdez le droit de rétractation légal une fois que nous
            lançons la production, si vous avez coché les cases. La garantie commerciale, elle, reste.
          </p>
          <p className="mt-4 text-sm">
            <Link className="inline-flex min-h-[44px] items-center underline" href="/cgv">
              Lire les CGV
            </Link>
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="font-serif text-3xl font-extrabold tracking-tight sm:text-4xl">Le 24, vous le lancez sur la télé</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          La narratrice lit votre dédicace, si vous le souhaitez. Personne d'autre n'a ce film. Offrez-le
          sans spoiler, ou commencez le vôtre.
        </p>
        <div className="mt-8 pb-24 sm:pb-0">
          <CtaButton>Créer mon film</CtaButton>
        </div>
      </section>
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 p-2 sm:hidden">
        <CtaButton>Créer mon film</CtaButton>
      </div>
    </main>
  );
}
