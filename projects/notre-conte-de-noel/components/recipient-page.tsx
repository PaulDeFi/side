import Link from "next/link";
import { CtaButton } from "@/components/cta-button";
import { ORDER_DEADLINE } from "@/lib/brand";
import { showAllRecipients } from "@/lib/flags";
import type { RecipientId } from "@/lib/funnel";

export type RecipientCopy = {
  title: string;
  eyebrow: string;
  lead: string;
  onlyYou: string;
  questions: string[];
  scenes: string[];
  howToGive: string;
  faq: { q: string; a: string }[];
};

export function RecipientPage({ copy, destinataire }: { copy: RecipientCopy; destinataire: RecipientId }) {
  const href = `/creer?destinataire=${destinataire}`;
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-sm uppercase tracking-[0.18em] text-gold">{copy.eyebrow}</p>
      <h1 className="mt-2 font-serif text-4xl leading-tight">{copy.title}</h1>
      <p className="mt-4 text-lg text-muted-foreground">{copy.lead}</p>
      <div className="mt-6">
        <CtaButton href={href} />
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{ORDER_DEADLINE.banner}</p>

      <section className="mt-12">
        <h2 className="font-serif text-2xl">Un cadeau que vous seuls comprenez</h2>
        <p className="mt-3 text-muted-foreground">{copy.onlyYou}</p>
      </section>

      <section className="mt-10">
        <h2 className="font-serif text-2xl">On vous demandera, par exemple</h2>
        <ul className="mt-4 space-y-2 text-muted-foreground">
          {copy.questions.map((q) => (
            <li key={q} className="rounded-2xl border border-border bg-card px-4 py-3">
              {q}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="font-serif text-2xl">Une phrase de vous, une scène dans le film</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-muted-foreground">
          {copy.scenes.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="font-serif text-2xl">Comment l'offrir</h2>
        <p className="mt-3 text-muted-foreground">{copy.howToGive}</p>
      </section>

      <section className="mt-10">
        <h2 className="font-serif text-2xl">Questions</h2>
        <dl className="mt-4 space-y-4">
          {copy.faq.map((item) => (
            <div key={item.q} className="rounded-2xl border border-border bg-card p-4">
              <dt className="font-medium">{item.q}</dt>
              <dd className="mt-2 text-sm text-muted-foreground">{item.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      {showAllRecipients() ? (
      <p className="mt-10 text-sm">
        Autres destinataires :{" "}
        <Link className="inline-flex min-h-11 min-w-11 items-center justify-center underline" href="/offrir-a-couple">
          couple
        </Link>
        ,{" "}
        <Link className="inline-flex min-h-11 min-w-11 items-center justify-center underline" href="/offrir-a-enfants">
          enfant
        </Link>
        ,{" "}
        <Link className="inline-flex min-h-11 items-center underline" href="/offrir-a-maman">
          maman
        </Link>
        ,{" "}
        <Link className="inline-flex min-h-11 items-center underline" href="/offrir-a-grands-parents">
          grands-parents
        </Link>
        .
      </p>
      ) : (
        <p className="mt-10 text-sm">
          <Link className="inline-flex min-h-11 min-w-11 items-center justify-center underline" href="/offrir-a-couple">
            Offrir à un couple
          </Link>
        </p>
      )}
      <div className="mt-8">
        <CtaButton href={href} />
      </div>
    </main>
  );
}
