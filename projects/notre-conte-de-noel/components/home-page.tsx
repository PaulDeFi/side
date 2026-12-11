import Link from "next/link";
import { BookSpread, PhotoToFigure } from "@/components/art";
import { CtaButton } from "@/components/cta-button";
import { PricingGrid } from "@/components/pricing-grid";
import { BRAND, ORDER_DEADLINE } from "@/lib/brand";

const STEPS = [
  {
    n: "1",
    title: "Vous racontez",
    text: "Quelques souvenirs, les prénoms, ce qui doit absolument apparaître. Six minutes, une question à la fois.",
  },
  {
    n: "2",
    title: "Une photo, si vous voulez",
    text: "Elle sert à dessiner les figures. Vous pouvez aussi décrire les traits.",
  },
  {
    n: "3",
    title: "L'affiche tout de suite",
    text: "Un aperçu avec vos prénoms, avant de payer. Ensuite seulement, le scénario et le film.",
  },
  {
    n: "4",
    title: "Le film pour le réveillon",
    text: "Vous relisez le scénario sous 24 h. Une retouche gratuite. Un humain relit le film. Commande avant le 21 décembre 23 h 59 : livraison avant midi le 24.",
  },
];

export function HomePage() {
  return (
    <main>
      <section className="hero-sky text-primary-foreground">
        <div className="mx-auto max-w-5xl px-4 pb-28 pt-8 sm:pb-12">
          <div className="mb-6">
            <video
              data-testid="hero-video"
              className="max-h-40 w-full overflow-hidden rounded-[28px] bg-night object-cover sm:max-h-72"
              poster="/hero-poster.svg"
              controls
              playsInline
              preload="metadata"
            >
              <source src="/demo.mp4" type="video/mp4" />
            </video>
            <p className="mt-2 text-xs text-primary-foreground/70">
              Extrait en français, généré avec l'aide d'une intelligence artificielle, puis relu par un humain. Le
              fichier définitif sera fourni (demo.mp4).
            </p>
          </div>
          <p className="text-sm uppercase tracking-[0.2em] text-gold">{ORDER_DEADLINE.longLabel}</p>
          <h1 className="mt-3 font-serif text-4xl leading-[1.05] sm:text-6xl">{BRAND.tagline}</h1>
          <p className="mt-4 max-w-xl text-lg text-primary-foreground/85">
            Vos prénoms, vos souvenirs, une narratrice. Un film d'animation à regarder le 24 décembre,
            pas un pull qui pique.
          </p>
          <div className="mt-6">
            <CtaButton light />
          </div>
          <p className="mt-4 text-sm text-primary-foreground/75">
            Les premiers films partiront pour le réveillon 2026. Aucun avis n'est affiché tant qu'aucun
            client n'a reçu le sien. Pas de compteur inventé.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-16" id="photo">
        <h2 className="font-serif text-3xl sm:text-4xl">De votre photo, des figures de papier</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Pas un sosie réaliste. Un personnage de conte, dessiné d'après ce que vous envoyez, ou d'après
          une description. La photo reste dans l'atelier, puis elle est effacée.
        </p>
        <div className="mt-8">
          <PhotoToFigure />
        </div>
      </section>

      <section className="bg-card py-16" id="exemple">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="font-serif text-3xl sm:text-4xl">Le style, pas un film client</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Tant que nous n'avons pas livré un premier conte, nous ne montrons pas de « vrai » film de
            famille. Voici le ton : livre ouvert, hiver, voix posée.
          </p>
          <div className="mt-8 overflow-hidden rounded-[28px] border border-border">
            <BookSpread />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-16" id="etapes">
        <h2 className="font-serif text-3xl sm:text-4xl">Comment naît le conte</h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2">
          {STEPS.map((step) => (
            <li key={step.n} className="rounded-3xl border border-border bg-card p-5">
              <p className="font-serif text-4xl text-gold">{step.n}</p>
              <h3 className="mt-2 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-pine py-16 text-primary-foreground">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="font-serif text-3xl sm:text-4xl">À la fin, une phrase à vous</h2>
          <p className="mt-3 max-w-2xl text-primary-foreground/80">
            Une dédicace, lue par la narratrice, si vous le souhaitez. Ce n'est pas un générique de
            stock. C'est la dernière phrase avant d'éteindre la lumière.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-16" id="prix">
        <h2 className="font-serif text-3xl sm:text-4xl">Un paiement unique, pas d'abonnement.</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Trois durées, prix TTC. Nous n'avons pas vendu plus cher les trente jours précédents.
        </p>
        <div className="mt-8">
          <PricingGrid />
        </div>
      </section>

      <section className="bg-card py-16">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="font-serif text-3xl sm:text-4xl">Si le film vous déçoit</h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Satisfait ou refait, sinon remboursé, 14 jours après la livraison, avec 1 retouche gratuite
            du scénario. Le film est nettement personnalisé : le droit de rétractation légal ne
            s'applique pas une fois la production lancée, à condition d'avoir coché les cases. La
            garantie commerciale, elle, reste.
          </p>
          <p className="mt-4 text-sm">
            <Link className="inline-flex min-h-11 items-center underline" href="/cgv">
              Lire les CGV
            </Link>
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-16">
        <h2 className="font-serif text-3xl sm:text-4xl">À qui l'offrir</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {[
            ["/offrir-a-couple", "Pour deux"],
            ["/offrir-a-enfants", "Pour un enfant"],
            ["/offrir-a-maman", "Pour maman"],
            ["/offrir-a-grands-parents", "Pour les grands-parents"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="inline-flex min-h-11 items-center rounded-3xl border border-border bg-card px-5 py-6 font-serif text-2xl">
              {label}
            </Link>
          ))}
        </div>
        <div className="mt-10 pb-24 sm:pb-0">
          <CtaButton />
        </div>
      </section>
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 p-2 sm:hidden">
        <CtaButton />
      </div>
    </main>
  );
}
