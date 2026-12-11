import Link from "next/link";
import { CtaButton } from "@/components/cta-button";
import { HeroDemo } from "@/components/hero-demo";
import { PhotoTo3d } from "@/components/photo-to-3d";
import { PricingGrid } from "@/components/pricing-grid";
import { HeroSocialProof, TestimonialSection } from "@/components/social-proof";
import { StillCarousel } from "@/components/still-carousel";
import { DELIVERY, GUARANTEE, ORDER_DEADLINE, SCENARIO_VALIDATION } from "@/lib/brand";
import { RECIPIENT_CHOICES, RECIPIENT_LABELS } from "@/lib/funnel";
import type { SocialProof } from "@/lib/social-proof";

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
    title: "Vous voyez l'affiche, nous livrons pour le 24",
    text: `Vous voyez le titre et vos prénoms avant de payer. Vous relisez le scénario sous ${SCENARIO_VALIDATION.label}. Vous commandez avant le ${ORDER_DEADLINE.label} ${ORDER_DEADLINE.timeLabel} : nous livrons ${DELIVERY.noonLabel}.`,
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

export function HomePage({ proof }: { proof: SocialProof }) {
  return (
    <main className="mx-auto max-w-6xl space-y-4">
      <section className="sheet overflow-hidden px-5 pb-8 pt-5 sm:px-10 sm:pb-12 sm:pt-6">
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12">
          <h1 className="order-1 text-[1.7rem] font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-[3.4rem]">
            Votre propre conte de Noël.
            <span className="mt-1 block text-primary">Vous en êtes les héros.</span>
          </h1>
          <div className="order-3 min-w-0 lg:order-2 lg:row-span-2" id="exemple">
            <HeroDemo large autoPlay />
          </div>
          <div className="order-2 lg:order-3">
            <div className="mt-1 sm:mt-4">
              <CtaButton wide>
                Créer mon film
                <span aria-hidden className="ml-2">
                  →
                </span>
              </CtaButton>
            </div>
            <ul className="mt-4 space-y-2 text-sm sm:text-base">
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-primary" aria-hidden>
                  ✓
                </span>
                Aperçu gratuit, sans carte bancaire
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-primary" aria-hidden>
                  ✓
                </span>
                Commandez jusqu'au {ORDER_DEADLINE.label}, à temps pour Noël
              </li>
            </ul>
            <HeroSocialProof proof={proof} />
          </div>
        </div>
      </section>

      <StillCarousel />

      <section className="sheet px-5 py-10 sm:px-10" id="personnages">
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          À partir de votre photo, nous créons vos personnages
        </h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Vous envoyez des photos, nous modelons les personnages en 3D. Pas un diaporama. Voici le style — pas encore un
          film client.
        </p>
        <div className="mt-8">
          <PhotoTo3d />
        </div>
      </section>

      <section className="sheet px-5 py-10 sm:px-10" id="demo">
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Voici à quoi ressemblera votre film</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Nous avons généré un extrait pour la lumière, la neige, la voix. Tant qu'aucun client n'a reçu le sien, nous ne
          prétendons pas le contraire.
        </p>
        <div className="mt-8">
          <HeroDemo large autoPlay={false} testId="sample-video" soundTestId="sample-sound" />
        </div>
      </section>

      <section className="sheet px-5 py-10 sm:px-10" id="etapes">
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Comment votre film prend vie</h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-3">
          {STEPS.map((step) => (
            <li key={step.n} className="rounded-[32px] border border-border bg-muted p-5">
              <p className="text-4xl font-extrabold text-primary">{step.n}</p>
              <h3 className="mt-2 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="sheet px-5 py-10 sm:px-10" id="destinataires" data-testid="home-recipients">
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Vous offrez le film à qui ?</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Choisissez. Nous adaptons le questionnaire : couple, enfant, parents, amis.
        </p>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {RECIPIENT_CHOICES.map((id) => (
            <Link
              key={id}
              href={`/creer?destinataire=${id}`}
              data-testid={`recipient-card-${id}`}
              className="inline-flex min-h-[72px] items-center justify-center rounded-[32px] border border-border bg-muted px-3 py-4 text-center text-lg font-extrabold tracking-tight hover:border-primary"
            >
              {RECIPIENT_LABELS[id]}
            </Link>
          ))}
        </div>
      </section>

      <TestimonialSection proof={proof} />

      <section className="sheet px-5 py-10 sm:px-10" id="dedicace">
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Et pour finir, votre dédicace</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          La narratrice lit vos phrases, si vous le souhaitez. Personne d'autre n'a ce film.
        </p>
      </section>

      <section className="sheet px-5 py-10 sm:px-10" id="prix">
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Vous payez une fois, pas d'abonnement</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Trois durées, prix TTC, TVA 20 % incluse. Nous n'avons pas vendu plus cher les trente jours précédents.
        </p>
        <div className="mt-8">
          <PricingGrid />
        </div>
      </section>

      <section
        className="rounded-[32px] bg-primary px-5 py-10 text-primary-foreground sm:px-10"
        id="delai"
        data-testid="deadline-banner"
      >
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Nous livrons pour le 24</h2>
        <p className="mt-3 max-w-2xl text-primary-foreground/90">
          {ORDER_DEADLINE.banner} Vous validez le scénario, nous envoyons le film. Nous n'ouvrons l'Express (3 h) que
          les 22 et 23 décembre, selon la capacité.
        </p>
      </section>

      <section className="sheet px-5 py-10 sm:px-10" id="faq">
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Vos questions</h2>
        <dl className="mt-8 space-y-3">
          {FAQ.map((item) => (
            <div key={item.q} className="rounded-[32px] border border-border bg-muted p-5">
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

      <section className="sheet px-5 py-10 sm:px-10">
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Si le film vous déçoit</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          {GUARANTEE.label}, {GUARANTEE.afterDays} jours après la livraison, avec {GUARANTEE.retouchLabel}. Vous
          personnalisez nettement le film : vous perdez le droit de rétractation légal une fois que nous lançons la
          production, si vous avez coché les cases. La garantie commerciale, elle, reste.
        </p>
        <p className="mt-4 text-sm">
          <Link className="inline-flex min-h-[44px] items-center underline" href="/cgv">
            Lire les CGV
          </Link>
        </p>
        <div className="mt-8 pb-24 sm:pb-0">
          <CtaButton wide>
            Créer mon film
            <span aria-hidden className="ml-2">
              →
            </span>
          </CtaButton>
        </div>
      </section>
      <div className="fixed inset-x-0 bottom-0 z-20 p-2 sm:hidden">
        <div className="rounded-full bg-primary shadow-lg">
          <CtaButton light={false}>Créer mon film</CtaButton>
        </div>
      </div>
    </main>
  );
}
