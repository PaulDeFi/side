import { AuditSiteCheck } from "@/components/visibility-check";
import { HomeMark } from "@/components/home-mark";
import type { AuditView, RankPlace } from "@/lib/audit-view";
import { checkerHref } from "@/lib/visibility-check";

const engineTone: Record<AuditView["engines"][number]["id"], string> = {
  chatgpt: "bg-[#fff1e8] text-[#9a3412]",
  gemini: "bg-[#eef6ff] text-[#1e4b7a]",
  perplexity: "bg-[#f6eef8] text-[#6b3f78]",
  claude: "bg-[#f3eee6] text-[#44403c]",
};

type AuditReportProps = {
  readonly audit: AuditView;
};

export function AuditReport({ audit }: AuditReportProps) {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 pt-6 pb-24">
      <HomeMark />
      <div className="mt-8 flex flex-col gap-12">
      <header>
        <p className="text-sm text-muted-foreground">28 novembre 2026</p>
        <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
          {audit.name}
        </h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed">{audit.result}</p>
        <dl className="mt-6 grid gap-3 sm:grid-cols-2">
          <Fact label="Ville" value={audit.city} />
          <Fact label="Site" value={audit.site} href={audit.site} />
          <Fact label="Téléphone" value={audit.phone} />
          <Fact label="E-mail" value={audit.email} href={`mailto:${audit.email}`} />
          <Fact label="Avis Google" value={audit.rating} />
        </dl>
        <AuditSiteCheck href={checkerHref(audit.site)} website={audit.site} />
        {audit.finding ? (
          <p className="mt-4 max-w-3xl text-sm leading-6">{audit.finding}</p>
        ) : null}
      </header>

      <section aria-labelledby="questions">
        <h2 id="questions" className="font-serif text-3xl tracking-tight">
          Les 3 questions
        </h2>
        <ol className="mt-4 flex list-decimal flex-col gap-3 pl-5">
          {audit.questions.map((question) => (
            <li key={question.index} className="leading-relaxed">
              {question.text}
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="engines">
        <h2 id="engines" className="font-serif text-3xl tracking-tight">
          Par moteur
        </h2>
        {audit.engines.map((engine) => (
          <section
            key={engine.id}
            className="rounded-3xl border border-border px-5 py-6"
            aria-labelledby={engine.id}
          >
            <h3 id={engine.id}>
              <span className={`rounded-full px-3 py-1 text-sm ${engineTone[engine.id]}`}>
                {engine.name}
              </span>
            </h3>
            <div className="mt-4 flex flex-col gap-5">
              {engine.questions.map((question) => (
                <div key={question.id} className="border-t border-border pt-4">
                  <p className="leading-relaxed">{question.text}</p>
                  {question.places.length > 0 ? (
                    <RankList places={question.places} />
                  ) : question.note ? (
                    <p className="mt-2 leading-relaxed">{question.note}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        ))}
      </section>

      <section aria-labelledby="competitors">
        <h2 id="competitors" className="font-serif text-3xl tracking-tight">
          Concurrents qui reviennent
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Sur les 3 questions, dans les réponses déjà enregistrées.
        </p>
        <ul className="mt-6 flex flex-col gap-4">
          {audit.competitors.map((competitor) => (
            <li key={competitor.name}>
              <div className="flex items-baseline justify-between gap-4">
                <span className="font-medium">{competitor.name}</span>
                <span className="shrink-0 text-sm text-muted-foreground">
                  {competitor.count} fois
                </span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-muted">
                <div
                  className="h-2 rounded-full bg-primary"
                  style={{ width: `${competitor.bar}%` }}
                />
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{competitor.detail}</p>
            </li>
          ))}
        </ul>
        {audit.onceLine ? (
          <p className="mt-6 text-sm text-muted-foreground">{audit.onceLine}</p>
        ) : null}
      </section>

      {audit.help.length > 0 ? (
        <section aria-labelledby="help">
          <h2 id="help" className="font-serif text-3xl tracking-tight">
            Comment fixer ?
          </h2>
          <div className="mt-4 flex max-w-3xl flex-col gap-3">
            {audit.help.map((sentence) => (
              <p key={sentence} className="leading-relaxed">
                {sentence}
              </p>
            ))}
          </div>
        </section>
      ) : null}
      </div>
    </main>
  );
}

function Fact({
  label,
  value,
  href,
}: {
  readonly label: string;
  readonly value: string;
  readonly href?: string;
}) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 break-words leading-relaxed">
        {href ? (
          <a className="text-primary underline" href={href} rel="noreferrer">
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

function RankList({ places }: { readonly places: readonly RankPlace[] }) {
  return (
    <ol className="mt-3 flex flex-col gap-3">
      {places.map((place) => (
        <li
          key={place.position}
          className={`grid grid-cols-[1.75rem_1fr] gap-3 ${place.self ? "rounded-2xl bg-primary/10 px-2 py-2" : ""}`}
        >
          <span className="font-serif text-xl leading-none">{place.position}</span>
          <span>
            <span
              className={`block h-2 rounded-full ${place.self ? "bg-primary" : "bg-foreground/20"}`}
              style={{ width: `${place.width}%` }}
            />
            <span className="mt-1 flex flex-wrap items-center gap-2 text-sm">
              <span>{place.name}</span>
              {place.self ? (
                <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                  vous
                </span>
              ) : null}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
