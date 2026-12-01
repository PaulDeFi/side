import { HomeMark } from "@/components/home-mark";
import { LookupForm } from "@/components/lookup-form";
import type { AuditSite } from "@/lib/audit-lookup";

type HomePageProps = {
  readonly sites: readonly AuditSite[];
};

export function HomePage({ sites }: HomePageProps) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col px-6 pb-24">
      <div className="pt-6">
        <HomeMark />
      </div>
      <section className="mx-auto flex w-full max-w-3xl flex-col pb-16 pt-10 sm:pb-24">
        <h1 className="text-balance text-center font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
          Votre entreprise apparaît sur Google et quand on demande à ChatGPT, Gemini,
          Perplexity et Claude.
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-center text-lg leading-relaxed text-muted-foreground">
          On mesure les questions, puis on publie les pages qui y répondent.
        </p>
        <LookupForm sites={sites} />
        <p className="mt-8 text-center text-sm text-muted-foreground">
          <a className="underline underline-offset-4" href="/check">
            Vérifier si un site est lisible par les IA
          </a>
        </p>
      </section>
    </main>
  );
}
