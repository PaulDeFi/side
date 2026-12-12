import Link from "next/link";
import { CtaButton } from "@/components/cta-button";
import { showUpsells } from "@/lib/flags";
import { DURATIONS, EXTRAS, FILM_DURATIONS, VOUCHER, euros } from "@/lib/pricing";

export function PricingGrid() {
  const upsells = showUpsells();
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {FILM_DURATIONS.map((id) => {
        const offer = DURATIONS[id];
        return (
          <article
            key={offer.id}
            className={`rounded-[32px] border bg-muted p-5 ${offer.featured ? "border-primary" : "border-border"}`}
            data-testid={`pricing-${id}`}
          >
            {offer.featured ? (
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">Le plus confortable</p>
            ) : null}
            <h3 className="mt-2 font-serif text-3xl">{offer.minutesLabel}</h3>
            <p className="mt-1 text-2xl font-semibold">{euros(offer.priceCents)}</p>
            <p className="mt-2 text-sm text-muted-foreground">{offer.pitch}</p>
            <p className="mt-3 text-xs text-muted-foreground">Vous payez TTC, une fois, pas d'abonnement.</p>
          </article>
        );
      })}
      {upsells ? (
        <article className="rounded-3xl border border-primary bg-card p-5 md:col-span-3" data-testid="pricing-pack">
          <h3 className="font-serif text-3xl">{DURATIONS.pack.minutesLabel}</h3>
          <p className="mt-1 text-2xl font-semibold">{euros(DURATIONS.pack.priceCents)}</p>
          <p className="mt-2 text-sm text-muted-foreground">{DURATIONS.pack.pitch}</p>
        </article>
      ) : null}
      <div className="md:col-span-3">
        <CtaButton href="/creer">Créer mon film</CtaButton>
      </div>
      {upsells ? (
        <div className="grid gap-3 md:col-span-3 md:grid-cols-3" data-testid="pricing-extras">
          {Object.values(EXTRAS).map((extra) => (
            <article key={extra.id} className="rounded-3xl border border-border bg-card p-4">
              <h4 className="font-medium">{extra.label}</h4>
              <p className="mt-1 text-lg font-semibold">{euros(extra.priceCents)}</p>
              <p className="mt-1 text-sm text-muted-foreground">{extra.pitch}</p>
            </article>
          ))}
        </div>
      ) : null}
      <p className="md:col-span-3 text-sm text-muted-foreground">
        <Link className="inline-flex min-h-[44px] items-center underline" href="/bon-cadeau">
          Bon cadeau {euros(VOUCHER.priceCents)}
        </Link>
        . Le destinataire crée le film avant le 21 décembre, 23 h 59.
      </p>
    </div>
  );
}
