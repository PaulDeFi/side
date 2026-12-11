import type { SocialProof } from "@/lib/social-proof";

function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-primary" aria-hidden>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i}>{i < Math.round(value) ? "★" : "☆"}</span>
      ))}
    </span>
  );
}

export function HeroSocialProof({ proof }: { proof: SocialProof }) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3" data-testid="hero-social-proof">
      {proof.avatars.length > 0 ? (
        <div className="flex -space-x-2" data-testid="tester-avatars">
          {proof.avatars.slice(0, 5).map((avatar) => (
            <img
              key={avatar.id}
              src={avatar.photoUrl}
              alt=""
              className="h-9 w-9 rounded-full border-2 border-white object-cover"
            />
          ))}
        </div>
      ) : null}
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground" data-testid="delivered-label">
          {proof.deliveredLabel ?? proof.fallbackLabel}
        </p>
        {proof.showRating && proof.average !== null && proof.averageLabel && proof.reviewCountLabel ? (
          <p className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-muted-foreground" data-testid="review-summary">
            <Stars value={proof.average} />
            <span className="font-semibold text-foreground">{proof.averageLabel}</span>
            <span>{proof.reviewCountLabel}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function TestimonialSection({ proof }: { proof: SocialProof }) {
  if (proof.quotes.length === 0) {
    return (
      <section className="sheet px-5 py-10 sm:px-10" id="avis" data-testid="tester-reviews-empty">
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Avis de nos premiers testeurs</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Nous n'affichons aucun avis tant qu'un testeur n'a pas donné le sien, avec son accord. La place reste
          ici.
        </p>
      </section>
    );
  }

  return (
    <section className="sheet px-5 py-10 sm:px-10" id="avis" data-testid="tester-reviews">
      <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Avis de nos premiers testeurs</h2>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Chaque avis vient d'une personne qui a testé le film. Nous marquons « Testeur ». Nous n'inventons rien.
      </p>
      {proof.showRating && proof.averageLabel && proof.reviewCountLabel && proof.average !== null ? (
        <p className="mt-4 flex flex-wrap items-center gap-2 text-sm" data-testid="review-summary-section">
          <Stars value={proof.average} />
          <span className="font-extrabold">{proof.averageLabel} / 5</span>
          <span className="text-muted-foreground">{proof.reviewCountLabel}</span>
        </p>
      ) : null}
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {proof.quotes.map((quote) => (
          <article key={quote.id} className="rounded-[32px] border border-border bg-muted p-5">
            <div className="flex items-center gap-3">
              {quote.photoUrl ? (
                <img src={quote.photoUrl} alt="" className="h-12 w-12 rounded-full object-cover" />
              ) : (
                <span className="grid h-12 w-12 place-items-center rounded-full bg-primary text-sm font-extrabold text-primary-foreground">
                  {quote.firstName.slice(0, 1)}
                </span>
              )}
              <div>
                <p className="font-semibold">{quote.firstName}</p>
                <p className="text-xs text-muted-foreground">
                  {quote.city ? `${quote.city} · ` : null}
                  <span className="rounded-full bg-white px-2 py-0.5 font-semibold text-primary">Testeur</span>
                </p>
              </div>
            </div>
            <p className="mt-3 text-sm text-primary" aria-label={`${quote.rating} sur 5`}>
              {"★".repeat(quote.rating)}
              {"☆".repeat(5 - quote.rating)}
            </p>
            <p className="mt-2 text-sm leading-relaxed">{quote.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
