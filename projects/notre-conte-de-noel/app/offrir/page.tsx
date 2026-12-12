import type { Metadata } from "next";
import Link from "next/link";
import { CtaButton } from "@/components/cta-button";
import { showUpsells } from "@/lib/flags";
import { euros, DURATIONS, VOUCHER } from "@/lib/pricing";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Offrir le conte",
  description: "Offrez un film d'animation de Noël. Le destinataire crée le film avant le 21 décembre, 23 h 59.",
  path: "/offrir",
});

export default function Page() {
  return (
    <main className="mx-auto max-w-lg px-4 py-10" data-testid="page-offrir">
      <p className="text-sm uppercase tracking-[0.18em] text-gold">Cadeau</p>
      <h1 className="mt-2 font-serif text-4xl">Le film, sans spoiler le 24</h1>
      <p className="mt-4 text-muted-foreground">
        Vous recevez un lien. Vous le glissez dans un message, ou vous le lancez sur la télé après le dessert.
        Quiconque a le lien peut regarder : gardez-le pour la famille.
      </p>
      <section className="mt-8 rounded-3xl border border-border bg-card p-5">
        <h2 className="font-serif text-2xl">Sur la télé</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
          <li>Ouvrez le lien sur le téléphone, puis « diffuser » vers la TV (AirPlay, Chromecast, HDMI).</li>
          <li>Baissez un peu la lumière. Le film dure au plus 3 minutes.</li>
          <li>Si le son est bas, montez celui de la TV, pas celui du téléphone.</li>
        </ul>
      </section>
      <section className="mt-6 rounded-3xl border border-border bg-card p-5">
        <h2 className="font-serif text-2xl">Carte cadeau</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Un PDF à imprimer, avec un QR code vers la page surprise. Après le paiement.
        </p>
      </section>
      <section className="mt-6 rounded-3xl border border-border bg-card p-5">
        <h2 className="font-serif text-2xl">Bon cadeau — {euros(VOUCHER.priceCents)}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{VOUCHER.pitch}</p>
        <p className="mt-4">
          <Link className="inline-flex min-h-12 items-center rounded-full bg-primary px-4 font-semibold text-primary-foreground" href="/bon-cadeau" data-testid="cta-voucher">
            Offrir un bon
          </Link>
        </p>
      </section>
      {showUpsells() ? (
        <section className="mt-6 rounded-3xl border border-border bg-card p-5">
          <h2 className="font-serif text-2xl">{DURATIONS.pack.minutesLabel} — {euros(DURATIONS.pack.priceCents)}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{DURATIONS.pack.pitch}</p>
        </section>
      ) : null}
      <div className="mt-8">
        <CtaButton />
      </div>
    </main>
  );
}
